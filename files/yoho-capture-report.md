# Capture report

```text
==============================================================================
CAPTURE SUMMARY
==============================================================================
  source          /tmp/capture.jsonl
  source type     jsonl
  records loaded  46
  framing         magic=5948 version=1
  frames          46  (raw chunks: 0, cipher events: 0)
  connections     2
  duration        36.2s
  first frame     2026-12-30 01:51:57

==============================================================================
OPCODES OBSERVED
==============================================================================
     op    hex dir     n min/avg/max len   fields
  --------------------------------------------------------------------------
     16   0x10 c2s     2 65/65/65          deviceId, appVersion, channel
     17   0x11 s2c     2 46/46/46          code, server, heartbeat
     32   0x20 c2s     2 86/86/86          deviceId, token, appVersion, channel
     33   0x21 s2c     2 49/49/49          code, userId, token
     48   0x30 c2s     8 24/24/24          page, pageSize
     49   0x31 s2c     8 5628/5630/5631    code, rooms
     64   0x40 c2s     4 19/19/19          roomId
     65   0x41 s2c     4 34/37/38          code, roomId(3), ok(3), msg(1)
     66   0x42 c2s     2 19/19/19          roomId
     67   0x43 s2c     2 10/10/10          code
    112   0x70 c2s     6 2/2/2             —
    113   0x71 s2c     4 10/10/10          code

==============================================================================
PAYLOAD DETAIL PER OPCODE
==============================================================================
-- op 16 (0x10) c2s x2 --
   deviceId             str          x2    "demo-device-0001"
   appVersion           str          x2    "1.0.0"
   channel              str          x2    ""
   sample: {"deviceId": "demo-device-0001", "appVersion": "1.0.0", "channel": ""}
   sample: {"deviceId": "demo-device-0001", "appVersion": "1.0.0", "channel": ""}

-- op 17 (0x11) s2c x2 --
   code                 int          x2    0
   server               str          x2    "mock-yoho"
   heartbeat            int          x2    20
   sample: {"code": 0, "server": "mock-yoho", "heartbeat": 20}
   sample: {"code": 0, "server": "mock-yoho", "heartbeat": 20}

-- op 32 (0x20) c2s x2 --
   deviceId             str          x2    "demo-device-0001"
   token                str          x2    "demo-token"
   appVersion           str          x2    "1.0.0"
   channel              str          x2    ""
   sample: {"deviceId": "demo-device-0001", "token": "demo-token", "appVersion": "1.0.0", "channel": ""}
   sample: {"deviceId": "demo-device-0001", "token": "demo-token", "appVersion": "1.0.0", "channel": ""}

-- op 33 (0x21) s2c x2 --
   code                 int          x2    0
   userId               str          x2    "u-1001"
   token                str          x2    "demo-token"
   sample: {"code": 0, "userId": "u-1001", "token": "demo-token"}
   sample: {"code": 0, "userId": "u-1001", "token": "demo-token"}

-- op 48 (0x30) c2s x8 --
   page                 int          x8    1, 2
   pageSize             int          x8    50
   sample: {"page": 1, "pageSize": 50}
   sample: {"page": 2, "pageSize": 50}

-- op 49 (0x31) s2c x8 --
   code                 int          x8    0
   rooms                list         x8    [{"roomId": "R00000", "name": "Tanta Music 000", "users": 404, "locked": false, …, [{"roomId": "R00050", "name": "Suez Chat 050", "users": 166, "locked": false, "l…
   sample: {"code": 0, "rooms": [{"roomId": "R00000", "name": "Tanta Music 000", "users": 404, "locked": false, "language": "ar", "tags": ["chill", "music"]}, {"roomId": "R00001", "name": "Tanta Night 001", "users": 519, "locked": false, "language": "ar", "tags": ["game", "chill"]}, {"roomId": "R00002", "name"…
   sample: {"code": 0, "rooms": [{"roomId": "R00050", "name": "Suez Chat 050", "users": 166, "locked": false, "language": "ar", "tags": ["chat", "game"]}, {"roomId": "R00051", "name": "Suez Lounge 051", "users": 431, "locked": false, "language": "en", "tags": ["music", "family"]}, {"roomId": "R00052", "name": …

-- op 64 (0x40) c2s x4 --
   roomId               str          x4    "R00087", "R00038", "R00031"
   sample: {"roomId": "R00087"}
   sample: {"roomId": "R00038"}

-- op 65 (0x41) s2c x4 --
   code                 int          x4    0, 1001
   roomId               str          x3    "R00087", "R00038"
   ok                   bool         x3    true
   msg                  str          x1    "room is full"
   sample: {"code": 0, "roomId": "R00087", "ok": true}
   sample: {"code": 0, "roomId": "R00038", "ok": true}

-- op 66 (0x42) c2s x2 --
   roomId               str          x2    "R00087", "R00038"
   sample: {"roomId": "R00087"}
   sample: {"roomId": "R00038"}

-- op 67 (0x43) s2c x2 --
   code                 int          x2    0
   sample: {"code": 0}
   sample: {"code": 0}

-- op 112 (0x70) c2s x6 --
   sample: {}
   sample: {}

-- op 113 (0x71) s2c x4 --
   code                 int          x4    0
   sample: {"code": 0}
   sample: {"code": 0}

==============================================================================
FIELD MAPPING SUGGESTIONS
==============================================================================
  app_version  -> appVersion       seen in c2s:op16, c2s:op32
  channel      -> channel          seen in c2s:op16, c2s:op32
  code         -> code             seen in s2c:op17, s2c:op33, s2c:op49, s2c:op65, s2c:op67, s2c:op113
  device_id    -> deviceId         seen in c2s:op16, c2s:op32
  message      -> msg              seen in s2c:op65
  page         -> page             seen in c2s:op48
  page_size    -> pageSize         seen in c2s:op48
  room_id      -> roomId           seen in c2s:op64, s2c:op65, c2s:op66
  rooms        -> rooms            seen in s2c:op49
  token        -> token            seen in c2s:op32, s2c:op33
  user_id      -> userId           seen in s2c:op33

==============================================================================
INTEGER CODE VALUES SEEN
==============================================================================
  s2c:op17.code                [0]
  s2c:op33.code                [0]
  s2c:op49.code                [0]
  s2c:op65.code                [0, 1001]
  s2c:op67.code                [0]
  s2c:op113.code               [0]

==============================================================================
INFERRED OPCODE ROLES  (verify before trusting)
==============================================================================
  hello           ->   16 (0x10  ) c2s [medium] first client frame of the session (contains a device-ish field)
  hello_ack       ->   17 (0x11  ) s2c [medium] first server frame after hello
  login           ->   32 (0x20  ) c2s [high] client frame carrying a token/auth field
  login_ack       ->   33 (0x21  ) s2c [medium] first server frame after login
  room_list       ->   48 (0x30  ) c2s [high] client frame with paging fields
  room_list_ack   ->   49 (0x31  ) s2c [high] server frame with a list payload after room_list
  room_join       ->   64 (0x40  ) c2s [high] client frame carrying a room-id field
  room_join_ack   ->   65 (0x41  ) s2c [low] first server frame after room_join
  room_leave      ->   66 (0x42  ) c2s [medium] later client frame with a room-id field and a different opcode
  room_leave_ack  ->   67 (0x43  ) s2c [low] first server frame after room_leave
  ping            ->  112 (0x70  ) c2s [medium] small payload opcode sent 3x by the client
  pong            ->  113 (0x71  ) s2c [medium] short reply that follows 2 of 3 pings on the same connection, paired in time rather than by frequency

```

## Timeline

```text
[01:51:57] conn1 c2s op=16 seq=1 len=65 {"deviceId": "demo-device-0001", "appVersion": "1.0.0", "channel": ""}
[01:51:57] conn1 s2c op=17 seq=1 len=46 {"code": 0, "server": "mock-yoho", "heartbeat": 20}
[01:51:57] conn1 c2s op=32 seq=2 len=86 {"deviceId": "demo-device-0001", "token": "demo-token", "appVersion": "1.0.0", "channel": ""}
[01:51:57] conn1 s2c op=33 seq=2 len=49 {"code": 0, "userId": "u-1001", "token": "demo-token"}
[01:51:57] conn1 c2s op=48 seq=3 len=24 {"page": 1, "pageSize": 50}
[01:51:57] conn1 s2c op=49 seq=3 len=5628 {"code": 0, "rooms": [{"roomId": "R00000", "name": "Tanta Music 000", "users": 404, "locked": false, "language": "ar", "tags": ["chill", "music"]}, {"roomId": "R00001", "name": "Tanta Night 001", "use…
[01:51:57] conn1 c2s op=48 seq=4 len=24 {"page": 2, "pageSize": 50}
[01:51:57] conn1 s2c op=49 seq=4 len=5631 {"code": 0, "rooms": [{"roomId": "R00050", "name": "Suez Chat 050", "users": 166, "locked": false, "language": "ar", "tags": ["chat", "game"]}, {"roomId": "R00051", "name": "Suez Lounge 051", "users":…
[01:51:57] conn1 c2s op=64 seq=5 len=19 {"roomId": "R00087"}
[01:51:57] conn1 s2c op=65 seq=5 len=38 {"code": 0, "roomId": "R00087", "ok": true}
[01:52:02] conn1 c2s op=112 seq=6 len=2 {}
[01:52:02] conn1 s2c op=113 seq=6 len=10 {"code": 0}
[01:52:03] conn1 c2s op=66 seq=7 len=19 {"roomId": "R00087"}
[01:52:03] conn1 s2c op=67 seq=7 len=10 {"code": 0}
[01:52:07] conn1 c2s op=112 seq=8 len=2 {}
[01:52:07] conn1 s2c op=113 seq=8 len=10 {"code": 0}
[01:52:09] conn1 c2s op=48 seq=9 len=24 {"page": 1, "pageSize": 50}
[01:52:09] conn1 s2c op=49 seq=9 len=5628 {"code": 0, "rooms": [{"roomId": "R00000", "name": "Tanta Music 000", "users": 404, "locked": false, "language": "ar", "tags": ["chill", "music"]}, {"roomId": "R00001", "name": "Tanta Night 001", "use…
[01:52:09] conn1 c2s op=48 seq=10 len=24 {"page": 2, "pageSize": 50}
[01:52:09] conn1 s2c op=49 seq=10 len=5631 {"code": 0, "rooms": [{"roomId": "R00050", "name": "Suez Chat 050", "users": 166, "locked": false, "language": "ar", "tags": ["chat", "game"]}, {"roomId": "R00051", "name": "Suez Lounge 051", "users":…
[01:52:09] conn1 c2s op=64 seq=11 len=19 {"roomId": "R00038"}
[01:52:09] conn1 s2c op=65 seq=11 len=38 {"code": 0, "roomId": "R00038", "ok": true}
[01:52:12] conn1 c2s op=112 seq=12 len=2 {}
[01:52:18] conn2 c2s op=16 seq=1 len=65 {"deviceId": "demo-device-0001", "appVersion": "1.0.0", "channel": ""}
[01:52:18] conn2 s2c op=17 seq=1 len=46 {"code": 0, "server": "mock-yoho", "heartbeat": 20}
[01:52:18] conn2 c2s op=32 seq=2 len=86 {"deviceId": "demo-device-0001", "token": "demo-token", "appVersion": "1.0.0", "channel": ""}
[01:52:18] conn2 s2c op=33 seq=2 len=49 {"code": 0, "userId": "u-1001", "token": "demo-token"}
[01:52:18] conn2 c2s op=48 seq=3 len=24 {"page": 1, "pageSize": 50}
[01:52:18] conn2 s2c op=49 seq=3 len=5628 {"code": 0, "rooms": [{"roomId": "R00000", "name": "Tanta Music 000", "users": 404, "locked": false, "language": "ar", "tags": ["chill", "music"]}, {"roomId": "R00001", "name": "Tanta Night 001", "use…
[01:52:18] conn2 c2s op=48 seq=4 len=24 {"page": 2, "pageSize": 50}
... (16 more frames)
```
