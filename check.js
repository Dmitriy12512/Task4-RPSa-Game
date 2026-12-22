const RoundCommitment = (() => {
  let activeRound = null;

  function bytesToHex(bytes) {
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function randomIndex(length) {
    if (!Number.isSafeInteger(length) || length < 1) {
      throw new RangeError('Move count must be a positive integer.');
    }

    const limit = 0x100000000 - (0x100000000 % length);
    const random = new Uint32Array(1);
    do {
      crypto.getRandomValues(random);
    } while (random[0] >= limit);

    return random[0] % length;
  }

  async function computeHmac(key, move) {
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      key,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign(
      'HMAC',
      cryptoKey,
      new TextEncoder().encode(move)
    );
    return bytesToHex(new Uint8Array(signature));
  }

  async function create(moves) {
    if (!Array.isArray(moves) || moves.length === 0) {
      throw new Error('Cannot create a commitment without moves.');
    }

    const key = crypto.getRandomValues(new Uint8Array(32));
    const index = randomIndex(moves.length);
    const move = moves[index];
    const commitment = await computeHmac(key, move);
    activeRound = { key, index, move, commitment };
    return { commitment, index };
  }

  async function reveal() {
    if (!activeRound) throw new Error('No active commitment round.');

    const { key, index, move, commitment } = activeRound;
    const verification = await computeHmac(key, move);
    return {
      index,
      move,
      commitment,
      key: bytesToHex(key),
      isValid: verification === commitment
    };
  }

  return { create, reveal };
})();
