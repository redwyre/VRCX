import sqliteService from './sqlite';

/**
 * @param key
 */
function transformKey(key: string | number | null) {
    return `config:${String(key).toLowerCase()}`;
}

class ConfigRepository {
    async init() {
        await sqliteService.executeNonQuery(
            'CREATE TABLE IF NOT EXISTS configs (`key` TEXT PRIMARY KEY, `value` TEXT)'
        );
    }

    async remove(key: string) {
        const _key = transformKey(key);

        await sqliteService.executeNonQuery(`DELETE FROM configs WHERE key = @key`, {
            '@key': _key
        });
    }

    /**
     * @param key
     * @param defaultValue
     * @returns      */

    async getString(key: string, defaultValue: string = null): Promise<string | null> {
        const _key = transformKey(key);
        let value = undefined;
        await sqliteService.execute(
            (row: any) => {
                value = row[0];
            },
            `SELECT value FROM configs WHERE key = @key`,

            {
                '@key': _key
            }
        );

        if (value === null || value === undefined || value === 'undefined') {
            return defaultValue;
        }
        return value;
    }

    /**
     * @param key
     * @param value
     * @returns      */
    async setString(key: string, value: string): Promise<void> {
        const _key = transformKey(key);
        const _value = String(value);

        await sqliteService.executeNonQuery(`INSERT OR REPLACE INTO configs (key, value) VALUES (@key, @value)`, {
            '@key': _key,
            '@value': _value
        });
    }

    /**
     * @param key
     * @param defaultValue
     * @returns      */

    async getBool(key: string, defaultValue: boolean = null): Promise<boolean | null> {
        const value = await this.getString(key, null);
        if (value === null || value === undefined) {
            return defaultValue;
        }
        return value === 'true';
    }

    /**
     * @param key
     * @param value
     * @returns      */
    async setBool(key: string, value: boolean): Promise<void> {
        await this.setString(key, value ? 'true' : 'false');
    }

    /**
     * @param key
     * @param defaultValue
     * @returns      */

    async getInt(key: string, defaultValue: number = null): Promise<number | null> {
        const value = await this.getString(key, null);
        if (value === null || value === undefined) {
            return defaultValue;
        }
        const parsed = parseInt(value, 10);
        if (isNaN(parsed) === true) {
            return defaultValue;
        }
        return parsed;
    }

    async setInt(key: string, value: any) {
        await this.setString(key, value);
    }

    async getFloat(key: string, defaultValue = null) {
        const value = await this.getString(key, null);
        if (value === null || value === undefined) {
            return defaultValue;
        }
        const parsed = parseFloat(value);
        if (isNaN(parsed) === true) {
            return defaultValue;
        }
        return parsed;
    }

    async setFloat(key: string, value: number) {
        await this.setString(key, String(value));
    }

    async getObject(key: string, defaultValue = null) {
        let value = await this.getString(key, null);
        if (value === null || value === undefined) {
            return defaultValue;
        }
        try {
            value = JSON.parse(value);
        } catch {
            // ignore JSON parse errors
        }
        if (value !== Object(value)) {
            return defaultValue;
        }
        return value;
    }

    async setObject(key: string, value: any) {
        await this.setString(key, JSON.stringify(value));
    }

    /**
     * @param key
     * @param defaultValue
     * @returns      */

    async getArray(key: string, defaultValue: Array<any> = null): Promise<any[] | null> {
        const value = await this.getObject(key, null);
        if (Array.isArray(value) === false) {
            return defaultValue;
        }
        return value;
    }

    async setArray(key: string, value: any) {
        await this.setObject(key, value);
    }
}

var self = new ConfigRepository();
window.configRepository = self;

export { self as default, ConfigRepository, transformKey };
