use libc::{c_char, c_int, pid_t, ssize_t};

unsafe extern "C" {
    pub fn pty_create_master(
        master_fd: *mut c_int,
        name_buf: *mut c_char,
        name_buf_len: libc::size_t,
    ) -> c_int;

    pub fn pty_set_window_size(master_fd: c_int, rows: c_int, cols: c_int) -> c_int;

    pub fn pty_spawn_shell(
        master_fd: c_int,
        shell_path: *const c_char,
        working_dir: *const c_char,
        child_pid: *mut pid_t,
    ) -> c_int;

    pub fn pty_read_data(
        master_fd: c_int,
        buf: *mut c_char,
        max_len: libc::size_t,
    ) -> ssize_t;

    pub fn pty_write_data(
        master_fd: c_int,
        buf: *const c_char,
        len: libc::size_t,
    ) -> ssize_t;

    pub fn pty_close_master(master_fd: c_int) -> c_int;

    pub fn pty_kill_child(pid: pid_t) -> c_int;
}
