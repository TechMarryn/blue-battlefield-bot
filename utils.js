import 'dotenv/config';

export async function DiscordRequest(endpoint, options) {
  const url = 'https://discord.com/api/v10/' + endpoint;

  if (options.body) {
    options.body = JSON.stringify(options.body);
  }

  const res = await fetch(url, {
    headers: {
      Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'User-Agent': 'Blue Battlefield Bot (None, v1.0.0)'
    },
    ...options
  });

  if (!res.ok) {
    const data = await res.json();
    console.log(res.status);
    throw new Error(JSON.stringify(data));
  }

  return res;
}

export async function InstallGlobalCommands(appId, commands) {
  const endpoint = `applications/${appId}/commands`;

  try {
    await DiscordRequest(endpoint, { method: 'PUT', body: commands });
  } catch (err) {
    console.log(err);
  }
}

export function ContainsGuildAndChannel(req) {
  if (!req.body.guild_id) {
    console.log('Could not get guild_id!')
    return false;
  } else if (!req.body.channel_id) {
    console.log('Could not get channel_id!')
    return false;
  } else {
    return true;
  }
}

export function PrepareEventsPerGuild(events, req) {
  events[req.body.guild_id] ??= {};
  events[req.body.guild_id][req.body.channel_id] ??= {};
}
