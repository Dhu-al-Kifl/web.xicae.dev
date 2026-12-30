#define _GNU_SOURCE
#include "pty_posix.h"

#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <sys/ioctl.h>
#include <sys/wait.h>
#include <termios.h>
#include <signal.h>
#include <errno.h>

int pty_create_master(int *master_fd, char *name_buf, size_t name_buf_len) {
    if (!master_fd) return -1;

    int fd = posix_openpt(O_RDWR | O_NOCTTY);
    if (fd < 0) return -1;

    if (grantpt(fd) != 0) {
        close(fd);
        return -2;
    }

    if (unlockpt(fd) != 0) {
        close(fd);
        return -3;
    }

    if (name_buf && name_buf_len > 0) {
        if (ptsname_r(fd, name_buf, name_buf_len) != 0) {
            close(fd);
            return -4;
        }
    }

    *master_fd = fd;
    return 0;
}

int pty_set_window_size(int master_fd, int rows, int cols) {
    if (master_fd < 0) return -1;

    struct winsize ws;
    memset(&ws, 0, sizeof(ws));
    ws.ws_row = (unsigned short)rows;
    ws.ws_col = (unsigned short)cols;

    return ioctl(master_fd, TIOCSWINSZ, &ws);
}

int pty_spawn_shell(int master_fd, const char *shell_path, const char *working_dir, pid_t *child_pid) {
    if (master_fd < 0 || !child_pid) return -1;

    char pts_name[64];
    if (ptsname_r(master_fd, pts_name, sizeof(pts_name)) != 0) {
        return -2;
    }

    pid_t pid = fork();
    if (pid < 0) {
        return -3;
    }

    if (pid == 0) {
        // Child process
        setsid();

        int slave_fd = open(pts_name, O_RDWR);
        if (slave_fd < 0) {
            _exit(1);
        }

#ifdef TIOCSCTTY
        ioctl(slave_fd, TIOCSCTTY, 0);
#endif

        dup2(slave_fd, STDIN_FILENO);
        dup2(slave_fd, STDOUT_FILENO);
        dup2(slave_fd, STDERR_FILENO);

        if (slave_fd > STDERR_FILENO) {
            close(slave_fd);
        }
        close(master_fd);

        if (working_dir && strlen(working_dir) > 0) {
            if (chdir(working_dir) != 0) {
                // Ignore chdir failure and continue in current dir
            }
        }

        // Set clean terminal environment
        setenv("TERM", "xterm-256color", 1);
        setenv("COLORTERM", "truecolor", 1);

        const char *chosen_shell = shell_path;
        if (!chosen_shell || strlen(chosen_shell) == 0) {
#ifdef __ANDROID__
            chosen_shell = "/system/bin/sh";
#else
            chosen_shell = getenv("SHELL");
            if (!chosen_shell) chosen_shell = "/bin/bash";
#endif
        }

        char *const argv[] = {(char *)chosen_shell, NULL};
        execvp(chosen_shell, argv);

        // Fallback to /bin/sh if execvp failed
        char *const fallback_argv[] = {"/bin/sh", NULL};
        execvp("/bin/sh", fallback_argv);
        _exit(127);
    }

    *child_pid = pid;
    return 0;
}

ssize_t pty_read_data(int master_fd, char *buf, size_t max_len) {
    if (master_fd < 0 || !buf || max_len == 0) return -1;
    return read(master_fd, buf, max_len);
}

ssize_t pty_write_data(int master_fd, const char *buf, size_t len) {
    if (master_fd < 0 || !buf || len == 0) return -1;
    return write(master_fd, buf, len);
}

int pty_close_master(int master_fd) {
    if (master_fd >= 0) {
        return close(master_fd);
    }
    return 0;
}

int pty_kill_child(pid_t pid) {
    if (pid > 0) {
        kill(pid, SIGTERM);
        usleep(50000);
        kill(pid, SIGKILL);
        waitpid(pid, NULL, WNOHANG);
        return 0;
    }
    return -1;
}
