#ifndef PTY_POSIX_H
#define PTY_POSIX_H

#include <stddef.h>
#include <sys/types.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct {
    int master_fd;
    pid_t child_pid;
    char pts_name[64];
} PtyProcess;

int pty_create_master(int *master_fd, char *name_buf, size_t name_buf_len);
int pty_set_window_size(int master_fd, int rows, int cols);
int pty_spawn_shell(int master_fd, const char *shell_path, const char *working_dir, pid_t *child_pid);
ssize_t pty_read_data(int master_fd, char *buf, size_t max_len);
ssize_t pty_write_data(int master_fd, const char *buf, size_t len);
int pty_close_master(int master_fd);
int pty_kill_child(pid_t pid);

#ifdef __cplusplus
}
#endif

#endif /* PTY_POSIX_H */
