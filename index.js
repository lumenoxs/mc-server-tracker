const mcstatus = require('node-mcstatus');
const mineflayer = require('mineflayer');
const sqlite3 = require('sqlite3');
const yaml = require('js-yaml');
const fs = require('fs');

let config;
try { config = yaml.safeLoad(fs.readFileSync('config.yml', 'utf8')); }
catch (err) { console.error(`Config error:\n${err}`); }

let dbs = {};

for (server in config.servers) {
    // fix
    dbs[key] = value ? new sqlite3.Database(`./${value}.db`) : false;
    // add logic for enabling per server
    dbs[key].run(`CREATE TABLE IF NOT EXISTS players (
            timestamp DataType TableConstraint DEFAULT default_value,
            another_column DataType TableConstraint DEFAULT default_value=
        );`,
        (err) => console.error(`Error while getting database ${value}.db:\n${err}`)
    );
}

const options = {
    query: query,
    timeout: timeout
}

function playersLog(timestamp, playerCount, players, limited) {

}

function motdLog(timestamp, motd) {

}

function iconLog(timestamp, url) {

}

function versionLog(timestamp, name, protocol) {

}


function statusLog(timestamp, online) {

}

function ping() {
    mcstatus.statusJava(host, port, options)
        .then((result) => {
            return {
                timestamp: result.retrieved_at,
                online: result.online,
                error: false,
                playerCount: result.players.online,
                players: result.players.list
            };
        })
        .catch((err) => {
            console.error(`Caught error while pinging ${host}:\n${err}`)
            return { error: true };
        });
}

function join() {
    const bot = mineflayer.createBot({
        host: host,
        port: port,
        auth: 'microsoft',
        version: joinVersion
    })

    bot.once('spawn', () => {
        const botPlayers = bot.players;
        bot.quit()
        return {
            timestamp: Date.now(),
            botPlayers: botPlayers
        };
    })
}

function check() {
    const pingResult = ping();

    if (pingResult.error) return;

    dbLog(pingResult.timestamp, pingResult.online);
    if (!pingResult.online) return;

    const limited = pingResult.playerCount == pingResult.players.length;
    const players = pingResult.rawPlayers.map(value => value.name_clean);

    if (limited && joinFallback) {
        const joinResult = join();
        dbLog(joinResult.timestamp, joinResult.botPlayers.length, joinResult.botPlayers, false);
    } else {
        dbLog(pingResult.timestamp, pingResult.playerCount, players, true);
    }
}