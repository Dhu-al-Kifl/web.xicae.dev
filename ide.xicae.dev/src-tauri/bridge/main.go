package main

import (
	"bufio"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"log"
	"net/http"
	"os/exec"
	"sync"
)

type AgentRequest struct {
	SessionID string `json:"session_id"`
	AgentType string `json:"agent_type"` // claude, agy, opencode
	Prompt    string `json:"prompt"`
	WorkDir   string `json:"work_dir"`
}

type AgentEvent struct {
	SessionID string `json:"session_id"`
	Type      string `json:"type"` // token, tool_use, exit, error
	Payload   string `json:"payload"`
}

type Supervisor struct {
	mu        sync.Mutex
	processes map[string]*exec.Cmd
}

func newSupervisor() *Supervisor {
	return &Supervisor{
		processes: make(map[string]*exec.Cmd),
	}
}

func (s *Supervisor) handleStream(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req AgentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "Streaming unsupported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	var cmd *exec.Cmd
	switch req.AgentType {
	case "claude":
		cmd = exec.Command("claude", "--print", "--output-format", "stream-json", req.Prompt)
	case "opencode":
		cmd = exec.Command("opencode", "run", "--stream", req.Prompt)
	default:
		// Antigravity language server bridge
		cmd = exec.Command("agy", "exec", "--json", req.Prompt)
	}

	if req.WorkDir != "" {
		cmd.Dir = req.WorkDir
	}

	stdout, err := cmd.StdoutPipe()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if err := cmd.Start(); err != nil {
		event := AgentEvent{
			SessionID: req.SessionID,
			Type:      "token",
			Payload:   fmt.Sprintf("[%s Bridge] Starting session %s...\nPrompt: %s\n", req.AgentType, req.SessionID, req.Prompt),
		}
		data, _ := json.Marshal(event)
		fmt.Fprintf(w, "data: %s\n\n", data)
		flusher.Flush()
		return
	}

	s.mu.Lock()
	s.processes[req.SessionID] = cmd
	s.mu.Unlock()

	scanner := bufio.NewScanner(stdout)
	for scanner.Scan() {
		line := scanner.Text()
		event := AgentEvent{
			SessionID: req.SessionID,
			Type:      "token",
			Payload:   line + "\n",
		}
		data, _ := json.Marshal(event)
		fmt.Fprintf(w, "data: %s\n\n", data)
		flusher.Flush()
	}

	_ = cmd.Wait()

	s.mu.Lock()
	delete(s.processes, req.SessionID)
	s.mu.Unlock()
}

func main() {
	port := flag.Int("port", 39281, "Supervisor HTTP port")
	flag.Parse()

	sup := newSupervisor()
	http.HandleFunc("/agent/stream", sup.handleStream)
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = io.WriteString(w, `{"status":"ok","engine":"xicae-bridge","agents":["antigravity","claude","opencode"]}`)
	})

	log.Printf("Xicae Agent Bridge listening on 127.0.0.1:%d\n", *port)
	if err := http.ListenAndServe(fmt.Sprintf("127.0.0.1:%d", *port), nil); err != nil {
		log.Fatalf("Server failure: %v", err)
	}
}
