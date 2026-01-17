import 'dotenv/config';
import express from 'express';
import { 
  verifyKeyMiddleware,
  InteractionType,
  InteractionResponseType,
  InteractionResponseFlags,
  MessageComponentTypes,
  ButtonStyleTypes
} from 'discord-interactions';
import {
  ContainsGuildAndChannel,
  PrepareEventsPerGuild
} from "./utils.js";

const app = express();
const PORT = process.env.PORT;
const events = {};

app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async (req, res) => {
  const { id, type, data } = req.body;

  if (type === InteractionType.PING) {
    return res.sends({ type: InteractionResponseType.PONG });
  }

  // Handle commands
  if (type === InteractionType.APPLICATION_COMMAND) {

    // Test command
    if (data.name === 'test') {
      console.log('Test command fired')
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: 'A test message'
        }
      });
    }

    // Setup guild and channel
    if (data.name === 'setup') {
      if (ContainsGuildAndChannel(req)) {
        PrepareEventsPerGuild(events, req);

        console.log(`Registered new guild: ${req.body.guild_id} and channel: ${req.body.channel_id}`);

        return res.send({
          type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
          data: {
            flags: InteractionResponseFlags.IS_COMPONENTS_V2,
            components: [
              {
                type: MessageComponentTypes.TEXT_DISPLAY,
                content: `Setup for guild: ${req.body.guild_id} and channel: ${req.body.channel_id} completed!`
              }
            ]
          }
        });
      }
    }

    if (data.name === 'signup') {
      if (ContainsGuildAndChannel(req)) {
        PrepareEventsPerGuild(events, req);

        console.log(`Creating new signup for time: ${data.options[0].value}`);

        events[req.body.guild_id][req.body.channel_id]['latest'] = data.options[0].value;
        events[req.body.guild_id][req.body.channel_id][data.options[0].value] ??= {
          'yes': {
            'galley': [],
            'carrack': []
          },
          'reserve': {
            'galley': [],
            'carrack': []
          },
          'no': []
        };

        return res.send({
          type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
          data: {
            flags: InteractionResponseFlags.IS_COMPONENTS_V2,
            components: [
              {
                type: MessageComponentTypes.TEXT_DISPLAY,
                content: `# Blue Battlefield Signup for ${data.options[0].value}`
              },
              {
                type: MessageComponentTypes.SEPARATOR,
                divider: true,
                spacing: 2
              },
              {
                type: MessageComponentTypes.TEXT_DISPLAY,
                content: 'Currently signed up: '
              },
              {
                type: MessageComponentTypes.SEPARATOR,
                divider: true,
                spacing: 1
              },
              {
                type: MessageComponentTypes.TEXT_DISPLAY,
                content: 'Reserve members: '
              },
              {
                type: MessageComponentTypes.SEPARATOR,
                divider: true,
                spacing: 1
              },
              {
                type: MessageComponentTypes.TEXT_DISPLAY,
                content: 'Refused members: '
              },
              {
                type: MessageComponentTypes.SEPARATOR,
                divider: true,
                spacing: 2
              },
              {
                type: MessageComponentTypes.ACTION_ROW,
                components: [
                  {
                    type: MessageComponentTypes.BUTTON,
                    custom_id: 'signup',
                    label: 'Accept',
                    style: ButtonStyleTypes.SUCCESS
                  },
                  {
                    type: MessageComponentTypes.BUTTON,
                    custom_id: 'refuse',
                    label: 'Decline',
                    style: ButtonStyleTypes.DANGER
                  },
                  {
                    type: MessageComponentTypes.BUTTON,
                    custom_id: 'reserve',
                    label: 'Reserve',
                    style: ButtonStyleTypes.PRIMARY
                  }
                ]
              }
            ]
          }
        });
      }
    }
  }

  if (type === InteractionType.MESSAGE_COMPONENT) {
    const componentId = data.custom_id;

    if (componentId === 'refuse') {

      console.log(`Adding user ${req.body.member.nick} / ${req.body.member.user.id} to refusal list`);
      
      let latest = events[req.body.guild_id][req.body.channel_id]['latest'];

      if (!events[req.body.guild_id][req.body.channel_id][latest]['no'].includes(req.body.member.nick)) {
        events[req.body.guild_id][req.body.channel_id][latest]['no'].push(req.body.member.nick);
      }

      console.log(events[req.body.guild_id][req.body.channel_id][latest]['no']);

      // Do... nothing? update message with refusal?
      res.send({
        type: InteractionResponseType.UPDATE_MESSAGE,
        data: {
          flags: InteractionResponseFlags.IS_COMPONENTS_V2,
          components: [
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              content: `# Blue Battlefield Signup for ${latest}`
            },
            {
              type: MessageComponentTypes.SEPARATOR,
              divider: true,
              spacing: 2
            },
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              content: `Currently signed up: ${[...events[req.body.guild_id][req.body.channel_id][latest]['yes']['galley'],...events[req.body.guild_id][req.body.channel_id][latest]['yes']['carrack']].join(', ')}`
            },
            {
              type: MessageComponentTypes.SEPARATOR,
              divider: true,
              spacing: 1
            },

            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              content: `Reserve members: ${[...events[req.body.guild_id][req.body.channel_id][latest]['reserve']['galley'],...events[req.body.guild_id][req.body.channel_id][latest]['reserve']['carrack']].join(', ')}`
            },
            {
              type: MessageComponentTypes.SEPARATOR,
              divider: true,
              spacing: 1
            },
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              content: `Refused members: ${events[req.body.guild_id][req.body.channel_id][latest]['no'].join(', ')}`
            },
            {
              type: MessageComponentTypes.SEPARATOR,
              divider: true,
              spacing: 2
            },
            {
              type: MessageComponentTypes.ACTION_ROW,
              components: [
                {
                  type: MessageComponentTypes.BUTTON,
                  custom_id: 'signup',
                  label: 'Accept',
                  style: ButtonStyleTypes.SUCCESS
                },
                {
                  type: MessageComponentTypes.BUTTON,
                  custom_id: 'refuse',
                  label: 'Decline',
                  style: ButtonStyleTypes.DANGER
                },
                {
                  type: MessageComponentTypes.BUTTON,
                  custom_id: 'reserve',
                  label: 'Reserve',
                  style: ButtonStyleTypes.PRIMARY
                }
              ]
            }
          ]
        }
      });
    }

    if (componentId === 'signup') {
      res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: InteractionResponseFlags.IS_COMPONENTS_V2,
          components: [
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              content: `Fuck you <@${req.body.member.user.id}>`
            }
          ]
        }
      });
    }

    if (componentId === 'signup') {

    }
  }
});

app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});
