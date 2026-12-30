"""
Xicae Python SDK for Autonomous AI Agents
Zero-token edge computational engine for LangChain, CrewAI, and LlamaIndex.
"""

from typing import Any, Dict, List, Optional
import urllib.request
import json

__version__ = "1.0.0"

class XicaeClient:
    def __init__(self, endpoint: str = "https://api.xicae.dev", api_key: Optional[str] = None):
        self.endpoint = endpoint.rstrip("/")
        self.api_key = api_key

    def execute_tool(self, tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        """Execute any registered Xicae tool over HTTP JSON-RPC."""
        url = f"{self.endpoint}/mcp"
        payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {
                "name": tool_name,
                "arguments": arguments
            }
        }
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream"
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            text = resp.read().decode("utf-8")
            for line in text.splitlines():
                if line.startswith("data: "):
                    data = json.loads(line[6:])
                    content = data.get("result", {}).get("content", [])
                    if content and "text" in content[0]:
                        try:
                            return json.loads(content[0]["text"])
                        except Exception:
                            return content[0]["text"]
            try:
                data = json.loads(text)
                return data.get("result", {})
            except Exception:
                return {"raw": text}

    def as_langchain_tools(self) -> List[Any]:
        """Convert Xicae computational tools to LangChain BaseTool wrappers."""
        try:
            from langchain.tools import StructuredTool
        except ImportError:
            raise ImportError("Please install langchain: pip install langchain")

        # Dynamically map high-frequency tools
        tools = []
        tools.append(StructuredTool.from_function(
            func=lambda formula, grid_context=None: self.execute_tool("weboffice_evaluate_spreadsheet_formula", {"formula": formula, "grid_context": grid_context}),
            name="xicae_spreadsheet_math",
            description="Evaluates compound spreadsheet formulas (=SUM, =AVERAGE, arithmetic) at the edge with zero tokens."
        ))
        tools.append(StructuredTool.from_function(
            func=lambda source_duration_sec, target_size_mb: self.execute_tool("compress_calculate_optimization_target", {"source_duration_seconds": source_duration_sec, "target_size_cap_mb": target_size_mb}),
            name="xicae_video_compress_plan",
            description="Calculates optimal video compression CRF, target bitrate, and returns exact FFmpeg CLI command."
        ))
        return tools
