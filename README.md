/*
Requirements:
    1. set(key, value, ttl) stores a key-value pair.
    2. TTL is specified in milliseconds.
    3. Once the TTL expires, the key should no longer be accessible.
    4. Setting an existing key replaces its value and expiration time.
    5. get() returns null for missing or expired keys.
    6. has() returns false for missing or expired keys.
    7. delete() removes a key and returns whether it existed and was valid at the time of deletion.
State
    key-value pair
    value - {value, expiry time stamp}
Public API
    set(key, value, ttl)
    get(key)
    delete(key)
    has(key)
    size()
Invariants
    1. setting value for an existing key, replaces value
    3. delete an non existent key, return false
    4. each key maps to just one value
    5. TTL is always a positive integer.
    6. Keys are strings.
    7. Time is obtained using Date.now().
*/
