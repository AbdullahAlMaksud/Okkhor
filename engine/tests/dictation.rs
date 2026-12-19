#![cfg(feature = "voice")]
use interprocess::local_socket::{prelude::*, GenericNamespaced, ListenerOptions};
use okkhor_engine::Voice;
use std::{
    io::{Read, Write},
    thread,
    time::Duration,
};

#[test]
fn round_trip_and_cancel() {
    let address = format!("okkhor-test-{}", std::process::id());
    let listener = ListenerOptions::new()
        .name(address.as_str().to_ns_name::<GenericNamespaced>().unwrap())
        .create_sync()
        .unwrap();
    let db = rusqlite::Connection::open_in_memory().unwrap();
    db.execute_batch("CREATE TABLE pref(k TEXT PRIMARY KEY,v TEXT);")
        .unwrap();
    let token = "12345678901234567890123456789012";
    db.execute(
        "INSERT INTO pref VALUES('socket',?),('proof',?)",
        [address.as_str(), token],
    )
    .unwrap();
    let handle = thread::spawn(move || {
        for end in [b'S', b'X'] {
            let mut stream = listener.accept().unwrap();
            let mut proof = [0; 32];
            stream.read_exact(&mut proof).unwrap();
            assert_eq!(proof, token.as_bytes());
            let mut cmd = [0];
            stream.read_exact(&mut cmd).unwrap();
            assert_eq!(cmd, [end]);
            if end == b'S' {
                stream.write_all("আমার Zoom meeting\0".as_bytes()).unwrap();
            }
        }
    });
    let mut session = Voice::start(&db).unwrap();
    assert_eq!(session.poll().unwrap(), None);
    session.stop().unwrap();
    let mut output = None;
    for _ in 0..100 {
        output = session.poll().unwrap();
        if output.is_some() {
            break;
        }
        thread::sleep(Duration::from_millis(10));
    }
    assert_eq!(output.unwrap(), "আমার Zoom meeting");
    drop(session);
    drop(Voice::start(&db).unwrap());
    handle.join().unwrap();
}
