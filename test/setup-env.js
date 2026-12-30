// The environment is validated on import, so it has to be set before any test file loads.
process.env.IMMICH_API_URL = 'http://immich.invalid';
process.env.IMMICH_API_KEY = 'test';
process.env.SYNC_ON_START = 'false';
