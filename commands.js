import 'dotenv/config';
import { InstallGlobalCommands } from './utils.js';

const TEST_COMMAND = {
  name: 'test',
  description: 'Test command',
  type: 1,
  integration_types: [0],
  contexts: [0]
};

const SETUP_COMMAND = {
  name: 'setup',
  description: 'Setup channel for bot',
  type: 1,
  integration_types: [0],
  contexts: [0]
};

const SIGNUP_COMMAND = {
  name: 'signup',
  description: 'Create a signup for a time',
  options: [
    {
      type: 3,
      name: 'time',
      description: 'Pick the signup time',
      required: true,
    }
  ],
  type: 1,
  integration_types: [0],
  contexts: [0]
}

const ALL_COMMANDS = [TEST_COMMAND, SETUP_COMMAND, SIGNUP_COMMAND];

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS);
