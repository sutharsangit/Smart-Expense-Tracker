const fs = require('fs').promises;
const path = require('path');

/**
 * Helper class to encapsulate asynchronous reading and writing to our local JSON database.
 */
class FileStorage {
  /**
   * Safe access check that initializes the file with an empty list if missing.
   * @param {string} filePath - Absolute path to the database file
   */
  static async ensureFileExists(filePath) {
    try {
      await fs.access(filePath);
    } catch {
      try {
        const directory = path.dirname(filePath);
        await fs.mkdir(directory, { recursive: true });
        await fs.writeFile(filePath, JSON.stringify([], null, 2), 'utf-8');
      } catch (err) {
        throw new Error(`Could not initialize database file: ${err.message}`);
      }
    }
  }

  /**
   * Reads data list from the JSON file.
   * @param {string} filePath - Absolute path to the database file
   * @returns {Promise<Array>} Parsed list of entries
   */
  static async read(filePath) {
    await this.ensureFileExists(filePath);
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(data);
    } catch (err) {
      console.error(`Read error from ${filePath}:`, err.message);
      throw new Error(`Read error: ${err.message}`);
    }
  }

  /**
   * Writes the data list to the JSON file.
   * @param {string} filePath - Absolute path to the database file
   * @param {Array} data - Data to persist
   */
  static async write(filePath, data) {
    try {
      const directory = path.dirname(filePath);
      await fs.mkdir(directory, { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error(`Write error to ${filePath}:`, err.message);
      throw new Error(`Write error: ${err.message}`);
    }
  }
}

module.exports = FileStorage;
