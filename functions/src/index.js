const { onCall } = require('firebase-functions/v2/https');
const { handleChat } = require('./chat');

exports.chat = onCall(
  {
    region: 'us-central1',
    memory: '256MiB',
    timeoutSeconds: 30,
  },
  handleChat
);
