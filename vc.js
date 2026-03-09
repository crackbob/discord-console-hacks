let wpRequire;
webpackChunkdiscord_app.push([[Symbol()], {}, (r) => r?.b && (wpRequire = r)]);

let storeModule = Object.values(wpRequire.c).flatMap(m => Object.values(m?.exports || {})).find(e => e?.Store?.getAll);
let getStore = (name) => storeModule.Store.getAll().find(s => s.getName() === name);

let vcSocket = Object.values(wpRequire.c).flatMap(m => Object.values(m?.exports || {})).find(e => e?.socket?.voiceStateUpdate)?.socket;

function patchVoiceState (newState) {
    let voiceState = getStore("VoiceStateStore").getVoiceStateForUser(getStore("UserStore").getCurrentUser().id);
    let currentState = {
        guildId: getStore("SelectedGuildStore").getGuildId(),
        channelId: getStore("SelectedChannelStore").getChannelId(),
        selfMute: voiceState?.selfMute ?? false,
        selfDeaf: voiceState?.selfDeaf ?? false,
        selfVideo: voiceState?.selfVideo ?? false
    }
    Object.assign(currentState, newState);
    vcSocket.voiceStateUpdate(currentState);
}

let fakeMute = () => patchVoiceState({ selfMute: true });
let fakeDeaf = () => patchVoiceState({ selfDeaf: true });
let fakeVideo = () => patchVoiceState({ selfVideo: true });
