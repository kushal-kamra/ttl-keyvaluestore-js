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

Test execution


*/

class TtlKeyValueStore {
    constructor(clock = () => Date.now()) {
        this.store = new Map();
        this.clock = clock;
        this.heap = new MinHeap();
        this.versionCounter = 1;
    }

    set(key, value, ttl) {

        if (typeof key !== "string") {
            throw new TypeError("Key must be a string");
        }

        if (!Number.isInteger(ttl) && ttl <= 0) {
            throw new TypeError("TTL must be a positive integer");
        }

        this._cleanupExpired();
        
        const expiryTime = this.clock() + ttl;
        const version = this.versionCounter++;

        this.store.set(key, {
            value,
            expiryTime,
            version
        });

        this.heap.insert({
            key,
            expiryTime,
            version
        })

        return true;
    }

    _cleanupExpired() {
        const currentTime = this.clock();

        while(this.heap.peek()) {
            const earliestExpiryHeapObject = this.heap.peek();

            if (currentTime < earliestExpiryHeapObject.expiryTime) {
                break;
            }

            const record = this.store.get(earliestExpiryHeapObject.key);

            if (record && record.version === earliestExpiryHeapObject.version) {
                this.store.delete(earliestExpiryHeapObject.key)
            }

            this.heap.extractMin();
        }
    }

    has(key) {
        this._cleanupExpired();

        if (!this.store.has(key)) return false;

        return true;
    }

    get(key) {
        this._cleanupExpired();

        if (!this.store.has(key)) return null;

        return this.store.get(key).value;
    }

    delete(key) {
        this._cleanupExpired();

        if (!this.store.has(key)) return false;

        return this.store.delete(key);
    }

    size() {
        this._cleanupExpired();

        return this.store.size;
    }
}

class MinHeap {
    constructor () {
        this.heap = [];
    }

    // Helper methods to get indices
    getParentIndex(i) {
        return Math.floor((i - 1) / 2);
    }

    getLeftChildIndex(i) {
        return (i * 2) + 1;
    }

    getRightChildIndex(i) {
        return (i * 2) + 2;
    }

    swap(i, j) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }

    bubbleUp(index) {
        while (index > 0) {
            let parentIndex = this.getParentIndex(index);

            if (this.heap[parentIndex].expiryTime > this.heap[index].expiryTime) {
                this.swap(index, parentIndex);
                
                index = parentIndex;
            } else {
                break;
            }
        }
    }

    insert(entry) {
        this.heap.push(entry);

        this.bubbleUp(this.heap.length - 1);
    }

    bubbleDown(index) {
        while (this.getLeftChildIndex(index) < this.heap.length) {
            let leftChildIndex = this.getLeftChildIndex(index);
            let rightChildIndex = this.getRightChildIndex(index);
            
            let smallerChildIndex = leftChildIndex;

            if (rightChildIndex < this.heap.length && this.heap[rightChildIndex].expiryTime < this.heap[leftChildIndex].expiryTime) {
                smallerChildIndex = rightChildIndex
            }

            if (this.heap[index].expiryTime <= this.heap[smallerChildIndex].expiryTime) {
                break;
            }

            this.swap(index, smallerChildIndex);
            index = smallerChildIndex;
        }
    }

    extractMin() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();

        let minValue = this.heap[0];

        this.heap[0] = this.heap.pop();

        this.bubbleDown(0);

        return minValue;
    }

    peek() {
        return this.heap.length === 0 ? null : this.heap[0];
    }
}

// const heap = new MinHeap();

// heap.insert({ key: "A", expiryTime: 1000 });
// heap.insert({ key: "B", expiryTime: 5000 });
// heap.insert({ key: "C", expiryTime: 2000 });
// heap.insert({ key: "D", expiryTime: 8000 });
// heap.insert({ key: "E", expiryTime: 3000 });
// heap.insert({ key: "F", expiryTime: 1500 });

// heap.insert({ key: "A", expiryTime: 1000 });
// heap.insert({ key: "B", expiryTime: 3000 });
// heap.insert({ key: "F", expiryTime: 1500 });
// heap.insert({ key: "D", expiryTime: 8000 });
// heap.insert({ key: "E", expiryTime: 5000 });
// heap.insert({ key: "C", expiryTime: 2000 });

// console.log(heap.heap);
// console.log(heap.peek());
// console.log(heap.extractMin());
// console.log(heap.heap);

let now = 1000;

const cache = new TtlKeyValueStore(() => now);

cache.set("A", 100, 5000);
cache.set("B", 200, 2000);

// Update A before its original expiration.
now = 2000;
cache.set("A", 300, 5000);

// B expires.
now = 3000;

// Expected:
console.log(cache.get("A")); // 300
console.log(cache.get("B")); // null
console.log(cache.size());   // 1

// A's original heap entry must NOT delete its updated value.