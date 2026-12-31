import { requestCustomSecret } from "../../pgp/session-broadcast.ts";
import { getCurrentAccountId } from "../../util.ts";
import host from '@plugin-host';
import { initAurionAPI } from '../utils.ts';
import { processSecret } from '../secrets/sender.ts';
import { config, settings } from '../../shared.ts';
import { sendToBridgeIframe } from '../secrets/sender.ts';

export async function fetchCryptDriveSecret(): Promise<string | null> {
  const {secret} = await requestCustomSecret('cryptpad-plugin', await getCurrentAccountId() || '')
  return secret;
}


export async function openCryptpad(logOutAll: boolean = false, initAccount: boolean = false): Promise<void> {
          const cryptpadDomain = await config('CryptpadURL');
          const send = await sendDATAtoCryptpad(cryptpadDomain, logOutAll, initAccount)
          if(!send){
            return;
          }

          host.ui.openExternalUrl(`${cryptpadDomain}/login?from=aurion`);
          if(logOutAll){
            await host.storage.set('logoutAsked', Date.now());
            await host.storage.set('forceLogout', Date.now());
            host.user.logout()
          }
}

export async function sendDATAtoCryptpad(cryptpadDomain: string, logOutAll: boolean = false, initAccount: boolean = false){
          const secret = await fetchCryptDriveSecret();
          if (!secret) {
            host.toast.error("Unable to retrieve secret. Please ensure your default key is unlocked and try again.");
            return false;
          }
    
          const { ciphertextHex, ivHex, seedHex } = await processSecret(secret);
    
          const api = await initAurionAPI();

        const baseData = await api.getCryptpadData();
        if (!baseData) {
                return undefined;
        }
        const token = baseData.token;
    
          const accounts = await host.user.getAccounts();
          const defaultAccount = accounts.find((acc: any) => acc.isConnected && acc.isDefault);
    
          if (!defaultAccount) {
            host.toast.error("No default connected account found.");
            return false;
          }
    
          const { avatarColor, email, serverUrl } = defaultAccount;
          const { id } = await api.createBridgeSecret(ciphertextHex);
    
          await sendToBridgeIframe(cryptpadDomain + '/bridge-minimal.html', cryptpadDomain, {
            type: 'WRITE_SECRET',
            secret: { id, seed: seedHex, iv: ivHex },
            mail: email,
            server: serverUrl,
            color: avatarColor,
            aurionToken: api.getToken(),
            Session_JWT: token,
            logoutAll: logOutAll ? Date.now() : false,
            initAccount: initAccount ? true : false
          });
          return true;
        }