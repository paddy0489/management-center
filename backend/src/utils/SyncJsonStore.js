const fs = require('fs');
const path = require('path');

const clone = (value) => {
    if (value === undefined) {
        return undefined;
    }

    return JSON.parse(JSON.stringify(value));
};

const matchesQuery = (item, query) => {
    if (!item || typeof item !== 'object') {
        return false;
    }

    return Object.entries(query).every(([key, value]) => item[key] === value);
};

class SyncJsonStoreFindRef {
    constructor(store, key, query) {
        this.store = store;
        this.key = key;
        this.query = query;
    }

    assign(patch) {
        return {
            write: () => {
                const data = this.store.read();
                const collection = Array.isArray(data[this.key]) ? data[this.key] : [];
                const index = collection.findIndex((item) => matchesQuery(item, this.query));

                if (index === -1) {
                    return undefined;
                }

                collection[index] = { ...collection[index], ...patch };
                data[this.key] = collection;
                this.store.write(data);
                return clone(collection[index]);
            },
        };
    }
}

class SyncJsonStoreCollectionRef {
    constructor(store, key) {
        this.store = store;
        this.key = key;
    }

    value() {
        const data = this.store.read();
        return clone(data[this.key]);
    }

    push(item) {
        return {
            write: () => {
                const data = this.store.read();
                const collection = Array.isArray(data[this.key]) ? data[this.key] : [];
                collection.push(item);
                data[this.key] = collection;
                this.store.write(data);
                return clone(collection);
            },
        };
    }

    remove(query) {
        return {
            write: () => {
                const data = this.store.read();
                const collection = Array.isArray(data[this.key]) ? data[this.key] : [];
                data[this.key] = collection.filter((item) => !matchesQuery(item, query));
                this.store.write(data);
                return clone(data[this.key]);
            },
        };
    }

    find(query) {
        return new SyncJsonStoreFindRef(this.store, this.key, query);
    }
}

class SyncJsonStore {
    constructor(filePath) {
        this.filePath = filePath;
        this.ensureFile();
    }

    ensureFile() {
        fs.mkdirSync(path.dirname(this.filePath), { recursive: true });

        if (!fs.existsSync(this.filePath)) {
            this.write({});
        }
    }

    read() {
        this.ensureFile();
        const raw = fs.readFileSync(this.filePath, 'utf8').trim();

        if (!raw) {
            return {};
        }

        return JSON.parse(raw);
    }

    write(data) {
        fs.writeFileSync(this.filePath, JSON.stringify(data, null, 4));
    }

    defaults(defaultValues) {
        return {
            write: () => {
                const data = this.read();

                for (const [key, value] of Object.entries(defaultValues)) {
                    if (data[key] === undefined) {
                        data[key] = clone(value);
                    }
                }

                this.write(data);
                return clone(data);
            },
        };
    }

    value() {
        return clone(this.read());
    }

    get(key) {
        return new SyncJsonStoreCollectionRef(this, key);
    }

    update(key, updater) {
        return {
            write: () => {
                const data = this.read();
                data[key] = updater(data[key]);
                this.write(data);
                return clone(data[key]);
            },
        };
    }
}

module.exports = SyncJsonStore;