const { onCall } = require('firebase-functions/v2/https');
const { createClaim, redeemClaim } = require('./claims');
const { handleChat } = require('./chat');

exports.createClaim = onCall(
  {
    region: 'us-central1'
  },
  async (request) => {
    if (!request.auth) {
      throw new Error('Unauthorized: User must be authenticated');
    }

    const ownerId = request.auth.uid;

    const result = await createClaim(ownerId);

    return result;
  }
);

exports.redeemClaim = onCall(
  {
    region: 'us-central1'
  },
  async (request) => {
    const { claimCode, hardwareId, deviceName } = request.data;

    if (!claimCode || !hardwareId) {
      throw new Error('Missing required fields: claimCode and hardwareId');
    }

    try {
      const result = await redeemClaim(claimCode, hardwareId, deviceName);
      return {
        success: true,
        ...result
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
);

exports.chat = onCall(
  {
    region: 'us-central1',
    memory: '256MiB',
    timeoutSeconds: 30,
  },
  handleChat
);
