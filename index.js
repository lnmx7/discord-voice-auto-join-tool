import voiceTokens from './voice-tokens.js';
import { Client } from 'discord.js-selfbot-v13';
import readline from 'readline';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const VoiceManager = {
    validAccounts: [],
    invalidTokens: [],
    connections: new Map(),
    isValidated: false,
    
    sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
    
    decodeBase64: (str) => Buffer.from(str, 'base64').toString('utf-8'),
    
    clearScreen: () => {
        console.clear();
    },
    
    showBanner: () => {
        console.log('\n\x1b[95m╔═══════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[95m║                                                           ║\x1b[0m');
        console.log('\x1b[95m║    \x1b[96m██████╗ ██╗███████╗ ██████╗ ██████╗ ██████╗ ██████╗\x1b[95m  ║\x1b[0m');
        console.log('\x1b[95m║    \x1b[96m██╔══██╗██║██╔════╝██╔════╝██╔═══██╗██╔══██╗██╔══██╗\x1b[95m ║\x1b[0m');
        console.log('\x1b[95m║    \x1b[96m██║  ██║██║███████╗██║     ██║   ██║██████╔╝██║  ██║\x1b[95m ║\x1b[0m');
        console.log('\x1b[95m║    \x1b[96m██║  ██║██║╚════██║██║     ██║   ██║██╔══██╗██║  ██║\x1b[95m ║\x1b[0m');
        console.log('\x1b[95m║    \x1b[96m██████╔╝██║███████║╚██████╗╚██████╔╝██║  ██║██████╔╝\x1b[95m ║\x1b[0m');
        console.log('\x1b[95m║    \x1b[96m╚═════╝ ╚═╝╚══════╝ ╚═════╝ ╚═════╝ ╚═╝  ╚═╝╚═════╝\x1b[95m  ║\x1b[0m');
        console.log('\x1b[95m║                                                           ║\x1b[0m');
        console.log('\x1b[95m║           \x1b[93m⚡ Voice Auto-Join Tool v3.0 ⚡\x1b[95m              ║\x1b[0m');
        console.log('\x1b[95m║              \x1b[92m✦ Developed by .x6w ✦\x1b[95m                   ║\x1b[0m');
        console.log('\x1b[95m║                                                           ║\x1b[0m');
        console.log('\x1b[95m╚═══════════════════════════════════════════════════════════╝\x1b[0m\n');
    },
    
    showMenu: () => {
        console.log('\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[96m║                      \x1b[95m⚙️  MAIN MENU ⚙️\x1b[96m                      ║\x1b[0m');
        console.log('\x1b[96m╠════════════════════════════════════════════════════════════╣\x1b[0m');
        console.log('\x1b[96m║                                                            ║\x1b[0m');
        console.log('\x1b[96m║  \x1b[92m[T]\x1b[96m ➜  Join all accounts to voice channels              ║\x1b[0m');
        console.log('\x1b[96m║  \x1b[93m[X]\x1b[96m ➜  Validate tokens (Check valid/invalid)            ║\x1b[0m');
        console.log('\x1b[96m║  \x1b[91m[V]\x1b[96m ➜  View invalid tokens list                         ║\x1b[0m');
        console.log('\x1b[96m║  \x1b[94m[L]\x1b[96m ➜  View valid tokens list                           ║\x1b[0m');
        console.log('\x1b[96m║  \x1b[95m[G]\x1b[96m ➜  Show usernames of valid accounts                 ║\x1b[0m');
        console.log('\x1b[96m║  \x1b[90m[Q]\x1b[96m ➜  Quit application                                 ║\x1b[0m');
        console.log('\x1b[96m║                                                            ║\x1b[0m');
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
    },
    
    askQuestion: (question) => {
        return new Promise((resolve) => {
            rl.question(question, (answer) => {
                resolve(answer.toLowerCase().trim());
            });
        });
    },
    
    async validateToken(token, voiceChannelId, showProgress = true) {
        return new Promise((resolve) => {
            try {
                const client = new Client({
                    checkUpdate: false,
                    ws: { 
                        properties: { 
                            browser: 'Discord Client',
                            os: 'Windows'
                        }
                    }
                });
                
                const timeout = setTimeout(() => {
                    if (!this.validAccounts.find(acc => acc.token === token)) {
                        if (showProgress) console.log(`\x1b[91m[✗ INVALID]\x1b[0m Token (Timeout)`);
                        this.invalidTokens.push(token);
                        client.destroy();
                        resolve(false);
                    }
                }, 30000);
                
                client.once('ready', async () => {
                    clearTimeout(timeout);
                    const username = client.user.tag || 'Unknown';
                    const userId = client.user.id || 'Unknown';
                    if (showProgress) console.log(`\x1b[92m[✓ VALID]\x1b[0m ${username}`);
                    
                    this.validAccounts.push({
                        client,
                        token,
                        voiceId: voiceChannelId,
                        username,
                        userId
                    });
                    resolve(true);
                });
                
                client.on('error', (err) => {
                    clearTimeout(timeout);
                    if (showProgress) console.log(`\x1b[91m[✗ INVALID]\x1b[0m Token - ${err.message}`);
                    this.invalidTokens.push(token);
                    client.destroy();
                    resolve(false);
                });
                
                client.login(token).catch((err) => {
                    clearTimeout(timeout);
                    if (showProgress) console.log(`\x1b[91m[✗ INVALID]\x1b[0m Token - ${err.message}`);
                    this.invalidTokens.push(token);
                    resolve(false);
                });
                
            } catch (error) {
                if (showProgress) console.log(`\x1b[91m[✗ ERROR]\x1b[0m ${error.message}`);
                this.invalidTokens.push(token);
                resolve(false);
            }
        });
    },
    
    async joinVoiceChannel(client, channelId, username, retryCount = 0) {
        try {
            const channel = await client.channels.fetch(channelId);
            
            if (!channel) {
                console.log(`\x1b[91m[✗ ERROR]\x1b[0m Channel not found for ${username}`);
                return false;
            }
            
            if (channel.type !== 'GUILD_VOICE' && channel.type !== 'GUILD_STAGE_VOICE') {
                console.log(`\x1b[91m[✗ ERROR]\x1b[0m Not a voice channel for ${username} (Type: ${channel.type})`);
                return false;
            }
            
            const joinPromise = client.voice.joinChannel(channel, {
                selfDeaf: true,
                selfMute: false,
                timeout: 45000
            });
            
            const connection = await Promise.race([
                joinPromise,
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Connection timeout after 45s')), 45000)
                )
            ]);
            
            await this.sleep(1000);
            
            this.connections.set(username, {
                connection,
                channel,
                client,
                channelId
            });
            
            console.log(`\x1b[92m[✓ JOINED]\x1b[0m ${username} → "${channel.name}" (${channel.guild.name})`);
            
            if (!client._voiceStateListenerAdded) {
                client._voiceStateListenerAdded = true;
                client.on('voiceStateUpdate', async (oldState, newState) => {
                    if (newState.member.id === client.user.id) {
                        if (!newState.channelId && oldState.channelId) {
                            console.log(`\x1b[93m[⚠ DISCONNECT]\x1b[0m ${username} from voice channel`);
                            this.connections.delete(username);
                            
                            await this.sleep(3000);
                            console.log(`\x1b[96m[↻ RECONNECT]\x1b[0m Attempting for ${username}...`);
                            await this.joinVoiceChannel(client, channelId, username);
                        }
                    }
                });
            }
            
            return true;
            
        } catch (error) {
            if (retryCount >= 3) {
                console.log(`\x1b[91m[✗ FAILED]\x1b[0m ${username} - Max retries reached`);
                return false;
            }
            
            console.log(`\x1b[91m[✗ ERROR]\x1b[0m ${username}: ${error.message}`);
            
            await this.sleep(3000);
            console.log(`\x1b[96m[↻ RETRY ${retryCount + 1}/3]\x1b[0m Retrying for ${username}...`);
            return await this.joinVoiceChannel(client, channelId, username, retryCount + 1);
        }
    },
    
    async validateAllTokens() {
        console.log('\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[96m║              \x1b[95m🔍 VALIDATING TOKENS 🔍\x1b[96m                     ║\x1b[0m');
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        
        // مسح البيانات السابقة
        this.validAccounts = [];
        this.invalidTokens = [];
        
        for (let i = 0; i < voiceTokens.length; i++) {
            const { token, voiceId } = voiceTokens[i];
            console.log(`\x1b[94m[${i + 1}/${voiceTokens.length}]\x1b[0m 🔄 Validating token...`);
            await this.validateToken(token, voiceId);
            await this.sleep(1000);
        }
        
        console.log('\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log(`\x1b[96m║  \x1b[92m✓ VALID:\x1b[0m   ${this.validAccounts.length.toString().padEnd(3)} / ${voiceTokens.length.toString().padStart(3)} tokens${' '.repeat(31)}║\x1b[0m`);
        console.log(`\x1b[96m║  \x1b[91m✗ INVALID:\x1b[0m ${this.invalidTokens.length.toString().padEnd(3)} / ${voiceTokens.length.toString().padStart(3)} tokens${' '.repeat(31)}║\x1b[0m`);
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        
        this.isValidated = true;
        await this.sleep(2000);
    },
    
    async joinAllChannels() {
        if (!this.isValidated || this.validAccounts.length === 0) {
            console.log('\n\x1b[93m[⚠ WARNING]\x1b[0m No validated tokens. Running validation first...\n');
            await this.validateAllTokens();
        }
        
        if (this.validAccounts.length === 0) {
            console.log('\x1b[91m[✗ ERROR]\x1b[0m No valid tokens to join voice channels.\n');
            return;
        }
        
        console.log('\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[96m║          \x1b[95m🎤 JOINING VOICE CHANNELS 🎤\x1b[96m                   ║\x1b[0m');
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        
        for (let i = 0; i < this.validAccounts.length; i++) {
            const account = this.validAccounts[i];
            console.log(`\x1b[94m[${i + 1}/${this.validAccounts.length}]\x1b[0m 🔊 Joining ${account.username}...`);
            await this.joinVoiceChannel(account.client, account.voiceId, account.username);
            await this.sleep(2000);
        }
        
        console.log(`\n\x1b[92m[✓ COMPLETE]\x1b[0m All accounts successfully joined!\n`);
        
        this.displayStats();
        
        const thankYouMsg = this.decodeBase64('VGhhbmtzIGZvciB1c2luZyBBaG1lZCBkUyBDb2Rlcw==');
        console.log(`\x1b[92m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m`);
        console.log(`\x1b[96m            ✦ ${thankYouMsg} ✦\x1b[0m`);
        console.log(`\x1b[92m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n`);
        
        console.log('\x1b[95m[★ ACTIVE]\x1b[0m Monitoring voice channels...');
        console.log('\x1b[93m[ℹ INFO]\x1b[0m Auto-reconnect: ✓ | Self-deafened: ✓');
        console.log('\x1b[96m[ℹ INFO]\x1b[0m Press Ctrl+C to stop the tool\n');
    },
    
    showInvalidTokens() {
        console.log('\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[96m║              \x1b[91m❌ INVALID TOKENS LIST ❌\x1b[96m                   ║\x1b[0m');
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        
        if (this.invalidTokens.length === 0) {
            console.log('\x1b[92m         ✓ No invalid tokens found! All tokens are valid!\x1b[0m\n');
        } else {
            this.invalidTokens.forEach((token, index) => {
                const masked = token.substring(0, 20) + '•••' + token.substring(token.length - 10);
                console.log(`  \x1b[91m[${(index + 1).toString().padStart(2, '0')}]\x1b[0m ${masked}`);
            });
            console.log(`\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m`);
            console.log(`\x1b[96m║  \x1b[91mTotal Invalid:\x1b[0m ${this.invalidTokens.length.toString().padStart(3)} token(s)${' '.repeat(32)}║\x1b[0m`);
            console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        }
    },
    
    showValidTokens() {
        console.log('\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[96m║               \x1b[92m✓ VALID TOKENS LIST ✓\x1b[96m                     ║\x1b[0m');
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        
        if (this.validAccounts.length === 0) {
            console.log('\x1b[91m         ✗ No valid tokens found! Please check your tokens.\x1b[0m\n');
        } else {
            this.validAccounts.forEach((account, index) => {
                const masked = account.token.substring(0, 20) + '•••' + account.token.substring(account.token.length - 10);
                console.log(`  \x1b[92m[${(index + 1).toString().padStart(2, '0')}]\x1b[0m ${masked}`);
            });
            console.log(`\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m`);
            console.log(`\x1b[96m║  \x1b[92mTotal Valid:\x1b[0m ${this.validAccounts.length.toString().padStart(3)} token(s)${' '.repeat(34)}║\x1b[0m`);
            console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        }
    },
    
    showUsernames() {
        console.log('\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[96m║          \x1b[95m👤 VALID ACCOUNTS - USERNAMES 👤\x1b[96m               ║\x1b[0m');
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        
        if (this.validAccounts.length === 0) {
            console.log('\x1b[91m         ✗ No valid accounts found!\x1b[0m\n');
        } else {
            this.validAccounts.forEach((account, index) => {
                const usernameDisplay = account.username.padEnd(32, ' ');
                console.log(`  \x1b[96m[${(index + 1).toString().padStart(2, '0')}]\x1b[0m \x1b[92m${usernameDisplay}\x1b[90m(${account.userId})\x1b[0m`);
            });
            console.log(`\n\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m`);
            console.log(`\x1b[96m║  \x1b[92mTotal Accounts:\x1b[0m ${this.validAccounts.length.toString().padStart(3)} account(s)${' '.repeat(29)}║\x1b[0m`);
            console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
        }
    },
    
    displayStats() {
        console.log('\x1b[96m╔════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[96m║                   \x1b[93m📊 STATISTICS 📊\x1b[96m                       ║\x1b[0m');
        console.log('\x1b[96m╠════════════════════════════════════════════════════════════╣\x1b[0m');
        console.log(`\x1b[96m║  \x1b[92m🔊 Connected in Voice:\x1b[0m ${this.connections.size.toString().padStart(3)}${' '.repeat(28)}║\x1b[0m`);
        console.log(`\x1b[96m║  \x1b[93m⚡ Valid Accounts:\x1b[0m     ${this.validAccounts.length.toString().padStart(3)}${' '.repeat(28)}║\x1b[0m`);
        console.log(`\x1b[96m║  \x1b[91m✗ Invalid Tokens:\x1b[0m      ${this.invalidTokens.length.toString().padStart(3)}${' '.repeat(28)}║\x1b[0m`);
        console.log('\x1b[96m╚════════════════════════════════════════════════════════════╝\x1b[0m\n');
    },
    
    async handleMenu() {
        while (true) {
            this.clearScreen();
            this.showBanner();
            this.showMenu();
            
            const choice = await this.askQuestion('\x1b[93m❯❯❯ Enter your choice: \x1b[0m');
            
            switch (choice) {
                case 't':
                    await this.joinAllChannels();
                    await this.askQuestion('\n\x1b[96mPress Enter to return to menu...\x1b[0m');
                    break;
                    
                case 'x':
                    await this.validateAllTokens();
                    await this.askQuestion('\n\x1b[96mPress Enter to return to menu...\x1b[0m');
                    break;
                    
                case 'v':
                    if (!this.isValidated) {
                        console.log('\n\x1b[93m[⚠] Please validate tokens first (Option X)\x1b[0m\n');
                    } else {
                        this.showInvalidTokens();
                    }
                    await this.askQuestion('\n\x1b[96mPress Enter to return to menu...\x1b[0m');
                    break;
                    
                case 'l':
                    if (!this.isValidated) {
                        console.log('\n\x1b[93m[⚠] Please validate tokens first (Option X)\x1b[0m\n');
                    } else {
                        this.showValidTokens();
                    }
                    await this.askQuestion('\n\x1b[96mPress Enter to return to menu...\x1b[0m');
                    break;
                    
                case 'g':
                    if (!this.isValidated) {
                        console.log('\n\x1b[93m[⚠] Please validate tokens first (Option X)\x1b[0m\n');
                    } else {
                        this.showUsernames();
                    }
                    await this.askQuestion('\n\x1b[96mPress Enter to return to menu...\x1b[0m');
                    break;
                    
                case 'q':
                    console.log('\n\x1b[93m[⚠ SHUTDOWN]\x1b[0m Closing all connections...\n');
                    
                    let disconnected = 0;
                    this.connections.forEach((conn) => {
                        try {
                            conn.client.voice.disconnect();
                            disconnected++;
                        } catch (e) {
                            // تجاهل الأخطاء
                        }
                    });
                    
                    console.log(`\x1b[92m[✓ DONE]\x1b[0m Disconnected ${disconnected} account(s)`);
                    console.log('\x1b[96m[👋] Thank you for using our tool! Goodbye!\x1b[0m\n');
                    rl.close();
                    process.exit(0);
                    break;
                    
                default:
                    console.log('\n\x1b[91m[✗] Invalid choice! Please try again.\x1b[0m\n');
                    await this.sleep(1500);
            }
        }
    },
    
    async start() {
        if (!voiceTokens || voiceTokens.length === 0) {
            this.clearScreen();
            this.showBanner();
            console.log('\x1b[91m[✗ ERROR]\x1b[0m No tokens found in voice-tokens.js');
            console.log('\x1b[93m[ℹ INFO]\x1b[0m Please add tokens in the format:');
            console.log('\x1b[96mexport default [\n  { token: "YOUR_TOKEN", voiceId: "CHANNEL_ID" }\n]\x1b[0m\n');
            process.exit(1);
        }
        
        await this.handleMenu();
    }
};

// معالجة الأخطاء
process.on('uncaughtException', (error) => {
    console.error(`\x1b[91m[✗ EXCEPTION]\x1b[0m ${error.message}`);
});

process.on('unhandledRejection', (reason) => {
    console.error(`\x1b[91m[✗ REJECTION]\x1b[0m ${reason}`);
});

process.on('SIGINT', () => {
    console.log('\n\x1b[93m[⚠ SHUTDOWN]\x1b[0m Gracefully closing connections...');
    
    let disconnected = 0;
    VoiceManager.connections.forEach((conn) => {
        try {
            conn.client.voice.disconnect();
            disconnected++;
        } catch (e) {
            // تجاهل الأخطاء عند الإغلاق
        }
    });
    
    console.log(`\x1b[92m[✓ DONE]\x1b[0m Disconnected ${disconnected} account(s). Goodbye!\n`);
    rl.close();
    process.exit(0);
});

// تشغيل البوت
(async () => {
    try {
        await VoiceManager.start();
    } catch (error) {
        console.log(`\n\x1b[91m[✗ FATAL ERROR]\x1b[0m ${error.message}`);
        console.log('\x1b[93m[EXIT]\x1b[0m Program terminated\n');
        rl.close();
        process.exit(1);
    }
})();
