use super::*;
use interprocess::local_socket::{prelude::*, GenericNamespaced, Stream};
use std::{
    io::{self, Read, Write},
    time::Instant,
};

pub struct Voice {
    socket: Stream,
    received: Vec<u8>,
    stopped: bool,
    started: Instant,
    heartbeat: Instant,
}
impl Voice {
    pub fn start(db: &Connection) -> io::Result<Self> {
        let address = read(db, "socket");
        let proof = read(db, "proof");
        if address.is_empty() || proof.len() != 32 {
            return Err(io::ErrorKind::NotConnected.into());
        }
        let mut socket = Stream::connect(address.to_ns_name::<GenericNamespaced>()?)?;
        socket.set_nonblocking(true)?;
        socket.write_all(proof.as_bytes())?;
        Ok(Self {
            socket,
            received: Vec::new(),
            stopped: false,
            started: Instant::now(),
            heartbeat: Instant::now(),
        })
    }
    pub fn stop(&mut self) -> io::Result<()> {
        if !self.stopped {
            self.socket.write_all(b"S")?;
            self.stopped = true;
        }
        Ok(())
    }
    pub fn poll(&mut self) -> io::Result<Option<String>> {
        if self.started.elapsed() > Duration::from_secs(190) {
            return Err(io::ErrorKind::TimedOut.into());
        }
        if !self.stopped && self.heartbeat.elapsed() > Duration::from_millis(500) {
            self.socket.write_all(b".")?;
            self.heartbeat = Instant::now();
        }
        let mut buf = [0; 4096];
        match self.socket.read(&mut buf) {
            // Nonblocking Windows byte pipes report a zero read while empty.
            Ok(0) if cfg!(windows) => Ok(None),
            Ok(0) => Err(io::ErrorKind::UnexpectedEof.into()),
            Ok(n) => {
                self.received.extend_from_slice(&buf[..n]);
                if self.received.len() > 65536 {
                    return Err(io::ErrorKind::InvalidData.into());
                }
                if self.received.last() == Some(&0) {
                    self.received.pop();
                    return Ok(Some(String::from_utf8_lossy(&self.received).into_owned()));
                }
                Ok(None)
            }
            Err(e) if e.kind() == io::ErrorKind::WouldBlock => Ok(None),
            Err(e) => Err(e),
        }
    }
}
impl Drop for Voice {
    fn drop(&mut self) {
        let _ = self.socket.write(b"X");
    }
}
