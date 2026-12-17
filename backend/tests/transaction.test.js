const assert = require('node:assert/strict');
const { afterEach, test } = require('node:test');
const { pool } = require('../src/config/database');
const withTransaction = require('../src/services/withTransaction');

const originalGetConnection = pool.getConnection;

afterEach(() => {
  pool.getConnection = originalGetConnection;
});

function createConnection(overrides = {}) {
  const events = [];
  const connection = {
    async beginTransaction() {
      events.push('begin');
    },
    async commit() {
      events.push('commit');
    },
    async rollback() {
      events.push('rollback');
    },
    release() {
      events.push('release');
    },
    destroy() {
      events.push('destroy');
    },
    events,
    ...overrides
  };

  pool.getConnection = async () => connection;
  return connection;
}

test('commits and releases a successful transaction', async () => {
  const connection = createConnection();

  const result = await withTransaction(async (activeConnection) => {
    assert.equal(activeConnection, connection);
    return 'saved';
  });

  assert.equal(result, 'saved');
  assert.deepEqual(connection.events, ['begin', 'commit', 'release']);
});

test('rolls back and releases when a transaction operation fails', async () => {
  const connection = createConnection();
  const failure = new Error('write failed');

  await assert.rejects(
    withTransaction(async () => {
      throw failure;
    }),
    (error) => error === failure
  );

  assert.deepEqual(connection.events, ['begin', 'rollback', 'release']);
});

test('rolls back repository work together when a later repository fails', async () => {
  const connection = createConnection();
  const failure = new Error('second repository failed');
  const firstRepository = {
    async save(activeConnection) {
      assert.equal(activeConnection, connection);
      connection.events.push('first repository');
    }
  };
  const secondRepository = {
    async save(activeConnection) {
      assert.equal(activeConnection, connection);
      connection.events.push('second repository');
      throw failure;
    }
  };

  await assert.rejects(
    withTransaction(async (activeConnection) => {
      await firstRepository.save(activeConnection);
      await secondRepository.save(activeConnection);
    }),
    (error) => error === failure
  );

  assert.deepEqual(connection.events, [
    'begin',
    'first repository',
    'second repository',
    'rollback',
    'release'
  ]);
});

test('destroys the connection if rollback fails', async () => {
  const rollbackFailure = new Error('rollback failed');
  const connection = createConnection({
    async rollback() {
      this.events.push('rollback');
      throw rollbackFailure;
    }
  });
  const failure = new Error('write failed');

  await assert.rejects(
    withTransaction(async () => {
      throw failure;
    }),
    (error) => {
      assert.ok(error instanceof AggregateError);
      assert.deepEqual(error.errors, [failure, rollbackFailure]);
      return true;
    }
  );

  assert.deepEqual(connection.events, ['begin', 'rollback', 'destroy']);
});
