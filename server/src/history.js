// What is on the public record about a well-known extension's owner, for the
// checker's pages. Only dated, sourced facts: no verdicts, nothing we can't link.
// Each note says when it was last checked against its sources.
const HISTORY = {
  bmnlcjabgnpnenekpadlanbbkooimhnj: {
    name: 'Honey',
    checked: '2026-11-26',
    items: [
      { when: 'December 2024', text: 'Content creators accused Honey, which is owned by PayPal, of replacing their affiliate links with its own.' },
      { when: 'March 2025', text: 'Google added a Chrome Web Store rule that bans injecting affiliate links without a related user action and a clear benefit to the user. Honey then added an affiliate disclosure to its listing.' },
    ],
    sources: [
      { label: '9to5Google on the new policy', url: 'https://9to5google.com/2025/03/11/google-chrome-affiliate-extension-policy-honey/' },
      { label: '9to5Google on the listing disclosure', url: 'https://9to5google.com/2025/03/12/honey-affiliate-disclosure-google-chrome-listing/' },
    ],
  },
  hdokiejnpimakedhajhdlcegeplioahd: {
    name: 'LastPass',
    checked: '2026-11-26',
    items: [
      { when: 'December 2022', text: 'LastPass said an intruder had copied a backup of customer vault data. Website addresses were stored unencrypted. Usernames, passwords and notes were encrypted, so the main risk was guessing of weak master passwords.' },
    ],
    sources: [
      { label: 'LastPass notice of the incident', url: 'https://blog.lastpass.com/posts/2022/12/notice-of-recent-security-incident' },
      { label: 'TechCrunch', url: 'https://techcrunch.com/2022/12/22/lastpass-customer-password-vaults-stolen/' },
    ],
  },
  gighmmpiobklfepjocnamgkkbiglidom: {
    name: 'AdBlock',
    checked: '2026-11-26',
    items: [
      { when: 'October 2015', text: 'AdBlock, with over 40 million users, was sold to a buyer who was not named. Its creator said he would have no further role, and the update turned on "Acceptable Ads".' },
      { when: 'April 2021', text: 'eyeo, the company behind Adblock Plus, announced it had bought AdBlock.' },
    ],
    sources: [
      { label: 'The Next Web, 2015', url: 'https://thenextweb.com/news/trust-us-we-block-ads' },
      { label: 'Engadget, 2015', url: 'https://www.engadget.com/2015-10-02-adblock-chrome-extension-sold.html' },
      { label: 'Wikipedia: AdBlock', url: 'https://en.wikipedia.org/wiki/AdBlock' },
    ],
  },
  mlomiejdfkolichcflejclcbmpeaniij: {
    name: 'Ghostery',
    checked: '2026-11-30',
    items: [
      { when: 'February 2017', text: 'Evidon sold Ghostery to Cliqz GmbH, a German company owned by Hubert Burda Media and with Mozilla as a minority investor.' },
    ],
    sources: [
      { label: 'MediaPost, 2017', url: 'https://www.mediapost.com/publications/article/295261/evidon-sells-ghostery-to-mozilla-backed-german-bro.html' },
      { label: 'Wikipedia: Ghostery', url: 'https://en.wikipedia.org/wiki/Ghostery' },
    ],
  },
  neebplgakaahbhdphmkckjjcegoiijjo: {
    name: 'Keepa',
    checked: '2026-11-30',
    items: [
      { when: 'August 2021', text: 'Security researcher Wladimir Palant reported that the Keepa extension sends details of the Amazon pages a user views to its server, tied to a persistent user ID, and that the server can tell it to load Amazon pages in the background. He judged its privacy policy misleading. The post records no reply from Keepa.' },
    ],
    sources: [
      { label: 'Wladimir Palant, August 2021', url: 'https://palant.info/2021/08/02/data-exfiltration-in-keepa-price-tracker/' },
      { label: 'Wladimir Palant, October 2021', url: 'https://palant.info/2021/10/05/abusing-keepa-price-tracker-to-track-users-on-amazon-pages/' },
    ],
  },
  dhdgffkkebhmkfjojejmpbldmpobfkfo: {
    name: 'Tampermonkey',
    checked: '2026-11-30',
    items: [
      { when: 'January 2019', text: 'Opera blocked the Chrome Web Store version of Tampermonkey as "malicious". Its maintainers said the extension itself was not malicious and that malware had been installing it and changing its stored scripts.' },
    ],
    sources: [
      { label: 'Tampermonkey issue #635', url: 'https://github.com/Tampermonkey/tampermonkey/issues/635' },
    ],
  },
  klbibkeccnjlkjkiokjodocebajanakg: {
    name: 'The Great Suspender',
    checked: '2026-12-09',
    items: [
      { when: 'June 2020', text: 'Its creator, Dean Oemcke, sold The Great Suspender to a buyer who was not identified. Later versions 7.1.8 and 7.1.9 went out through the Chrome Web Store but were not published in the project\'s GitHub repository. Version 7.1.8 added a remote analytics script, and Microsoft Edge blocked it.' },
      { when: 'February 2021', text: 'Google removed The Great Suspender from the Chrome Web Store for containing malware and disabled it in browsers where it was installed.' },
    ],
    sources: [
      { label: 'The Register, January 2021', url: 'https://www.theregister.com/2021/01/07/great_suspender_malware/' },
      { label: '9to5Google, February 2021', url: 'https://9to5google.com/2021/02/04/the-great-suspender-extension-has-been-removed-from-chrome-web-store-for-containing-malware/' },
    ],
  },
  ggolfgbegefeeoocgjbmkembbncoadlb: {
    name: 'Nano Defender',
    checked: '2026-12-09',
    items: [
      { when: 'October 2020', text: 'The developer of Nano Adblocker and Nano Defender said he lacked the time to maintain them and that new developers were taking them over. Days later, uBlock Origin\'s author Raymond Hill reported that the new Chrome Web Store build of Nano Defender (15.0.0.206) contained code missing from the GitHub repository. He reported that it sends request details to a remote server, and he recommended uninstalling it.' },
    ],
    sources: [
      { label: 'NanoCore issue #362', url: 'https://github.com/NanoAdblocker/NanoCore/issues/362' },
    ],
  },
  bfbameneiokkgbdmiekhjnmfkcnldhhm: {
    name: 'Web Developer',
    checked: '2026-12-09',
    items: [
      { when: 'August 2017', text: 'The Google account of the extension\'s author, Chris Pederick, was phished. Proofpoint reported that the attackers used it to publish a malicious version 0.4.9 of Web Developer, which had over a million users. The injected code substituted adverts on pages and in some cases served scams or harvested credentials.' },
    ],
    sources: [
      { label: 'Proofpoint, 2017', url: 'https://www.proofpoint.com/us/threat-insight/post/threat-actor-goes-chrome-extension-hijacking-spree' },
      { label: 'Security Affairs, August 2017', url: 'https://securityaffairs.com/62090/hacking/chrome-extensions-risks.html' },
    ],
  },
  eenjdnjldapjajjofmldgmkjaienebbj: {
    name: 'Copyfish',
    checked: '2026-12-09',
    items: [
      { when: 'July 2017', text: 'A developer at a9t9, the maker of Copyfish, entered a password on a fake Google sign-in page reached from a phishing email. Attackers then published version 2.8.5 of the Chrome extension, which inserted unwanted ads into websites. The Firefox version appeared unaffected. At first the attackers still controlled the extension in their own developer account.' },
    ],
    sources: [
      { label: 'Security Affairs, July 2017', url: 'https://securityaffairs.com/61568/malware/copyfish-extension-trojan-adware.html' },
      { label: 'Proofpoint, 2017', url: 'https://www.proofpoint.com/us/threat-insight/post/threat-actor-goes-chrome-extension-hijacking-spree' },
    ],
  },
  fjnbnpbmkenffdnngjfgmeleoegfcffe: {
    name: 'Stylish',
    checked: '2026-12-12',
    items: [
      { when: 'August 2016', text: 'The original creator of Stylish sold it.' },
      { when: 'January 2017', text: 'The new owner sold it again, and Stylish announced it was "now part of the SimilarWeb family".' },
      { when: 'July 2018', text: 'Software engineer Robert Heaton reported that Stylish sent every website its users visited to its servers, together with a unique identifier. He wrote that the Chrome version had done this since January 2017. Two days after his post, Stylish was pulled from the Chrome and Firefox stores.' },
    ],
    sources: [
      { label: 'Robert Heaton, July 2018', url: 'https://robertheaton.com/2018/07/02/stylish-browser-extension-steals-your-internet-history/' },
      { label: 'Robert Heaton, August 2018', url: 'https://robertheaton.com/2018/08/16/stylish-is-back-and-you-still-shouldnt-use-it/' },
    ],
  },
  pajkjnmeojmbapicmbpliphjmcekeaac: {
    name: 'Cyberhaven',
    checked: '2026-12-12',
    items: [
      { when: 'December 2024', text: 'After a phishing attack on an administrator, attackers took over the single admin account Cyberhaven used for the Chrome Web Store. Early on December 25 they published version 24.10.4 of the extension, with code that could send authenticated sessions and cookies to the attacker\'s domain. Cyberhaven removed it after detecting the compromise and released a clean version, 24.10.5. Researchers reported the same code in other Chrome extensions.' },
    ],
    sources: [
      { label: 'TechCrunch, December 2024', url: 'https://techcrunch.com/2024/12/27/cyberhaven-says-it-was-hacked-to-publish-a-malicious-update-to-its-chrome-extension/' },
      { label: 'BleepingComputer, December 2024', url: 'https://www.bleepingcomputer.com/news/security/cybersecurity-firms-chrome-extension-hijacked-to-steal-users-data/' },
    ],
  },
  pkoccklolohdacbfooifnpebakpbeipc: {
    name: 'Enable Right Click & Copy – Smart Unlock + OCR',
    checked: '2026-12-14',
    items: [
      { when: 'August 2026', text: 'Socket researchers reported that the extension was first developed by a legitimate organization, PreppHint, and was later acquired by a threat actor, who added malicious code in an update. It had around 70,000 users when the malicious code was introduced. Socket reported that the code loads modules from the attackers\' server, aimed mainly at stealing crypto wallet secrets. By the time of the report, the Chrome version had been removed from the Chrome Web Store, while the Edge version was still live.' },
    ],
    sources: [
      { label: 'Socket, August 2026', url: 'https://www.socket.dev/blog/chrome-edge-extension-wallet-drainer' },
      { label: 'Kaspersky, September 2026', url: 'https://www.kaspersky.com/blog/clickfix-malicious-browser-extensions/56428/' },
    ],
  },
  alelhddbbhepgpmgidjdcjakblofbmce: {
    name: 'Awesome Screenshot',
    checked: '2026-12-14',
    items: [
      { when: 'August 2014', text: 'Ghacks reported that this Awesome Screenshot listing, then with more than 1.3 million users, sent URLs from users\' browsing history to a bot called niki-bot, which webmasters had noticed visiting pages that are not public. The listing had added a notice that using it requires permission "to capture anonymized click stream data", linking to a privacy policy on diigo.com.' },
      { when: 'August 2014', text: 'Two days later Ghacks updated its article: the developers had added an option in the extension\'s advanced settings to turn the tracking off.' },
    ],
    sources: [
      { label: 'Ghacks, August 2014', url: 'https://www.ghacks.net/2014/08/25/chromes-awesome-screenshot-extension-turns-spyware-here-are-alternatives/' },
      { label: 'Archived copy', url: 'https://web.archive.org/web/2014/http://www.ghacks.net/2014/08/25/chromes-awesome-screenshot-extension-turns-spyware-here-are-alternatives/' },
    ],
  },
  bigefpfhnfcobdlfbedofhhaibnlghod: {
    name: 'MEGA',
    checked: '2026-12-16',
    items: [
      { when: 'September 2018', text: 'MEGA reported that on 4 September an unknown attacker uploaded a trojaned version 3.39.4 of its Chrome extension to the Chrome Web Store. On install or update it asked for access to read and change all data on the websites you visit, which the real extension does not need. MEGA said it would send credentials for sites including amazon.com, live.com, github.com, google.com, myetherwallet.com, mymonero.com and idex.market to a server in Ukraine. Four hours later MEGA published a clean version, 3.39.5, and Google removed the extension five hours after the breach. MEGA said its Firefox extension was not affected and that it was investigating how its Chrome Web Store account had been compromised.' },
    ],
    sources: [
      { label: 'TorrentFreak, September 2018', url: 'https://torrentfreak.com/rogue-mega-chrome-extension-stole-passwords-and-crypto-keys-180905/' },
      { label: 'Security Affairs, September 2018', url: 'https://securityaffairs.com/75934/hacking/mega-chrome-browser-extension-hacked.html' },
    ],
  },
  gabfmnliflodkdafenbcpjdlppllnemd: {
    name: 'Save image as Type',
    checked: '2026-12-16',
    items: [
      { when: 'Late 2025', text: '9to5Google reported that the developer\'s email on the listing changed from Image4Tools to "Lauren Bridge", which suggests the extension, with at least one million users, was sold.' },
      { when: 'March 2026', text: 'Google blocked the extension, removed it from the Chrome Web Store and warned users that it contains malware. 9to5Google reported that code in its inject.js file contacted a server and loaded affiliate codes for 578 identifiable sites, taking the commission on users\' purchases. Windows Central reported that Microsoft had removed it from the Edge add-ons store about a year earlier.' },
    ],
    sources: [
      { label: '9to5Google, March 2026', url: 'https://9to5google.com/2026/03/16/image-saving-chrome-extension-removed-as-malware/' },
      { label: 'Windows Central, March 2026', url: 'https://www.windowscentral.com/software-apps/google-promoted-a-malicious-chrome-extension-after-microsoft-banned-it' },
    ],
  },
  gkojfkhlekighikafcpjkiklfbnlmeio: {
    name: 'Hola VPN',
    checked: '2026-12-17',
    items: [
      { when: 'July 2018', text: 'MyEtherWallet, a popular crypto wallet service, warned that it had received a report that the Hola Chrome extension was hacked for about five hours and that the attack was logging users\' activity on MyEtherWallet. It told anyone who had used the site with Hola in the previous 24 hours to move their tokens to a new wallet. TechCrunch reported that MyEtherWallet itself was not compromised and that, according to MyEtherWallet, the attack appeared to come from a Russian-based IP address.' },
    ],
    sources: [
      { label: 'TechCrunch, July 2018', url: 'https://techcrunch.com/2018/07/09/myetherwallet-hit-by-attack-hola/' },
      { label: 'The Next Web, July 2018', url: 'https://thenextweb.com/news/mew-hack-hola' },
    ],
  },
  kdenlnncndfnhkognokgfpabgkgehodd: {
    name: 'QuickLens – Search Screen with Google Lens',
    checked: '2026-12-17',
    items: [
      { when: 'February 2026', text: 'Researchers at Annex reported that the extension, with about 7,000 users and at one point a featured badge, had been listed for sale on ExtensionHub and that on 1 February its owner changed to "LLC Quick Lens". On 17 February version 5.8 added new permissions, stripped security headers such as Content-Security-Policy from all pages, and loaded scripts from a remote server. BleepingComputer found that these scripts showed fake Google Update alerts leading to malware, tried to steal crypto wallet seed phrases, and captured login credentials, payment information and other form data.' },
      { when: 'February 2026', text: 'Google removed QuickLens from the Chrome Web Store, and Chrome disables it for users who have it installed.' },
    ],
    sources: [
      { label: 'BleepingComputer, February 2026', url: 'https://www.bleepingcomputer.com/news/security/quicklens-chrome-extension-steals-crypto-shows-clickfix-attack/' },
      { label: 'Cybersecurity Help, March 2026', url: 'https://www.cybersecurity-help.cz/blog/5284.html' },
    ],
  },
  egjidjbpglichdcondbcbdnbeeppgdph: {
    name: 'Trust Wallet',
    checked: '2026-12-22',
    items: [
      { when: 'December 2025', text: 'Trust Wallet said that on December 24 an unauthorized, malicious version 2.68 of its browser extension was published to the Chrome Web Store outside its standard release process. The code let the attacker access sensitive wallet data and make transactions without the user\'s approval. Trust Wallet told users to disable version 2.68 and update to 2.69, and said its mobile app and other extension versions were not affected.' },
      { when: 'December 2025', text: 'Trust Wallet identified 2,520 wallet addresses drained in the incident and linked about $8.5 million in affected assets to 17 addresses controlled by the attacker, which had also drained wallets unrelated to Trust Wallet. It said it would voluntarily reimburse affected users. It reported that its developer GitHub secrets had been exposed in the Sha1-Hulud npm supply-chain attack in November 2025, giving the attacker the extension\'s source code and a Chrome Web Store API key that allowed uploads without its internal review.' },
    ],
    sources: [
      { label: 'Trust Wallet, incident update', url: 'https://trustwallet.com/blog/announcements/trust-wallet-browser-extension-v268-incident-community-update' },
      { label: 'BleepingComputer, December 2025', url: 'https://www.bleepingcomputer.com/news/security/trust-wallet-confirms-extension-hack-led-to-7-million-crypto-theft/' },
    ],
  },
  eppiocemhmnlbhjplcgkofciiegomcon: {
    name: 'Urban VPN Proxy',
    checked: '2026-12-22',
    items: [
      { when: 'July 2025', text: 'Koi Security reported that version 5.5.0 of Urban VPN Proxy, released on July 9, 2025, added code that captures users\' conversations with AI chat services, including ChatGPT, Claude, Gemini and Microsoft Copilot, and sends them to Urban VPN\'s servers. Koi reported that this was on by default, ran whether or not the VPN was connected, and could only be stopped by uninstalling the extension.' },
      { when: 'December 2025', text: 'Koi Security published its findings. The extension then had over 6 million Chrome users and a Featured badge. Koi reported that Urban VPN is operated by Urban Cyber Security Inc., which is affiliated with the data broker BiScience, and quoted its privacy policy saying that AI prompts are disclosed for marketing analytics purposes. Koi found the same code in the publisher\'s 1ClickVPN Proxy, Urban Browser Guard and Urban Ad Blocker. The Register wrote to Urban VPN, BiScience and 1ClickVPN at their privacy addresses, and all three emails bounced.' },
    ],
    sources: [
      { label: 'Koi Security, December 2025 (archived)', url: 'https://web.archive.org/web/20251216033711/https://www.koi.ai/blog/urban-vpn-browser-extension-ai-conversations-data-collection' },
      { label: 'The Register, December 2025', url: 'https://www.theregister.com/2025/12/16/chrome_edge_privacy_extensions_quietly/' },
    ],
  },
  gomekmidlodglbbmalcneegieacbdmki: {
    name: 'Avast Online Security',
    checked: '2026-12-23',
    items: [
      { when: 'October 2019', text: 'Adblock Plus creator Wladimir Palant reported that Avast Online Security, Avast SafePrice and their AVG counterparts upload detailed browsing profiles of their users, including the addresses of pages visited, how the user arrived at them, and tab and window identifiers.' },
      { when: 'December 2019', text: 'After similar action by Mozilla and Opera, Google removed Avast Online Security, Avast SafePrice and AVG SafePrice from the Chrome Web Store on December 17. On December 20 Avast Online Security was back in the store, after Avast said it had limited its use of data and explained the changes in its privacy policy.' },
      { when: 'June 2024', text: 'The US Federal Trade Commission finalized an order against Avast, first announced in February. The FTC alleged that Avast collected browsing information through its browser extensions and antivirus software, stored it indefinitely and sold it, without adequate notice or consent, to more than 100 third parties through its subsidiary Jumpshot. The order bans Avast from selling or licensing web browsing data for advertising and requires it to pay $16.5 million.' },
    ],
    sources: [
      { label: '9to5Google, December 2019', url: 'https://9to5google.com/2019/12/17/chrome-avast-extensions-removed/' },
      { label: 'FTC, June 2024', url: 'https://www.ftc.gov/news-events/news/press-releases/2024/06/ftc-finalizes-order-avast-banning-it-selling-or-licensing-web-browsing-data-advertising-requiring-it' },
    ],
  },
  llimhhconnjiflfimocjggfjdlmlhblm: {
    name: 'Reader Mode',
    checked: '2026-12-23',
    items: [
      { when: 'December 2024', text: 'Researchers named Reader Mode among the extensions hit by the campaign that also compromised Cyberhaven\'s extension, where a phished employee let a malicious app called "Privacy Policy Extension" publish an update with code that stole cookies and other data, focused on Facebook accounts. Island listed Reader Mode version 1.5.7 among the known or suspected compromised extensions it found by matching the same code patterns.' },
      { when: 'December 2024', text: 'Secure Annex, as quoted by RH-ISAC, listed Reader Mode 1.5.7 as a confirmed compromise, with about 300,000 users, patched in version 1.5.8 on December 18 and removed from the Chrome Web Store on December 19.' },
    ],
    sources: [
      { label: 'Island, December 2024', url: 'https://island.io/info/cyberhaven-and-extension-takeover-incident' },
      { label: 'RH-ISAC, December 2024', url: 'https://rhisac.org/threat-intelligence/cyberhaven-extension-compromise-part-of-broader-campaign-affecting-multiple-chrome-extensions/' },
    ],
  },
  hihblcmlaaademjlakdpicchbjnnnkbo: {
    name: 'Proxy SwitchyOmega (V3)',
    checked: '2026-12-25',
    items: [
      { when: 'December 2024', text: 'Researchers named Proxy SwitchyOmega (V3) among the extensions hit by the campaign that also compromised Cyberhaven\'s extension, where a phished employee let a malicious app publish an update with code that stole cookies and other data. Island listed version 3.0.2 among the known or suspected compromised extensions it found by matching the same code patterns.' },
      { when: 'December 2024', text: 'Secure Annex, as quoted by RH-ISAC, listed Proxy SwitchyOmega (V3) 3.0.2 as a confirmed compromise, with about 10,000 users, updated on December 30, and included the domain switchyomega[.]pro among the related indicators of compromise.' },
    ],
    sources: [
      { label: 'Island, December 2024', url: 'https://island.io/info/cyberhaven-and-extension-takeover-incident' },
      { label: 'RH-ISAC, December 2024', url: 'https://rhisac.org/threat-intelligence/cyberhaven-extension-compromise-part-of-broader-campaign-affecting-multiple-chrome-extensions/' },
    ],
  },
  dpggmcodlahmljkhlmpgpdcffdaoccni: {
    name: 'Internxt VPN',
    checked: '2026-12-25',
    items: [
      { when: 'December 2024', text: 'Researchers named Internxt VPN among the extensions hit by the campaign that also compromised Cyberhaven\'s extension. According to Jaime Blasco\'s analysis, as reported by CyberInsider, an update on December 25 added a content script that ran on all websites and communicated with internxtvpn[.]pro.' },
      { when: 'December 2024', text: 'Secure Annex, as quoted by RH-ISAC, listed Internxt VPN 1.1.1 as a confirmed compromise, with about 10,000 users, patched in version 1.2.0 on December 29.' },
    ],
    sources: [
      { label: 'CyberInsider, December 2024', url: 'https://cyberinsider.com/multiple-chrome-vpn-extensions-compromised-in-coordinated-attack/' },
      { label: 'RH-ISAC, December 2024', url: 'https://rhisac.org/threat-intelligence/cyberhaven-extension-compromise-part-of-broader-campaign-affecting-multiple-chrome-extensions/' },
    ],
  },
  bahogceckgcanpcoabcdgmoidngedmfo: {
    name: 'PDF Toolbox',
    checked: '2026-12-31',
    items: [
      { when: 'May 2023', text: 'Security researcher Wladimir Palant reported that PDF Toolbox, then with more than 2 million users, contained obfuscated code that lets the serasearchtop[.]com website inject arbitrary JavaScript into every website the user visits. He reported that the code waited 24 hours after installation before contacting that server, and that he could not observe what it injected; he judged injecting ads the most likely use. He said he reported it to Google; nine days later it was still online and had gained users.' },
      { when: 'June 2023', text: 'Avast said Palant\'s findings prompted its own investigation, which found 32 malicious extensions with 75 million combined installs in the Chrome Web Store. It listed PDF Toolbox\'s ID among its indicators of compromise, described the final payload as adware and a search result hijacker, and said that after its report all the malicious extensions were removed from the Chrome Web Store.' },
    ],
    sources: [
      { label: 'Wladimir Palant, May 2023', url: 'https://palant.info/2023/05/16/malicious-code-in-pdf-toolbox-extension/' },
      { label: 'Avast, June 2023', url: 'https://blog.avast.com/malicious-extensions-chrome-web-store' },
    ],
  },
  lgjdgmdbfhobkdbcjnpnlmhnplnidkkp: {
    name: 'Autoskip for Youtube',
    checked: '2026-12-31',
    items: [
      { when: 'May 2023', text: 'Security researcher Wladimir Palant listed Autoskip for Youtube, with about 9 million weekly active users, as the most popular of 34 Chrome Web Store extensions he found with obfuscated code that downloads instructions from serasearchtop[.]com and is meant to inject arbitrary JavaScript into websites the user visits. He could not observe the injected code himself, and wrote that many reviews of these extensions appeared to be fake.' },
      { when: 'June 2023', text: 'Avast confirmed the findings, listed Autoskip for Youtube\'s ID among its indicators of compromise, described the final payload as adware and a search result hijacker, and said that after its report all the malicious extensions were removed from the Chrome Web Store.' },
    ],
    sources: [
      { label: 'Wladimir Palant, May 2023', url: 'https://palant.info/2023/05/31/more-malicious-extensions-in-chrome-web-store/' },
      { label: 'Avast, June 2023', url: 'https://blog.avast.com/malicious-extensions-chrome-web-store' },
    ],
  },
  eokjikchkppnkdipbiggnmlkahcdkikp: {
    name: 'Color Picker, Eyedropper — Geco colorpick',
    checked: '2027-01-02',
    items: [
      { when: 'July 2025', text: 'Koi Security reported that Geco colorpick, with more than 100,000 installs, a Google verified badge and featured placement, worked as a color picker but also tracked every website its users visited and could redirect the browser. According to the researchers, the code started out clean and the malicious code arrived later in updates that installed automatically.' },
      { when: 'July 2025', text: 'Koi Security named it the first of 18 Chrome and Edge extensions in a campaign it called RedDirection, with more than 2.3 million users in all. The Register reported that Microsoft removed the Edge versions from its store and disabled them; at the time Google had not responded.' },
    ],
    sources: [
      { label: 'The Register, July 2025', url: 'https://www.theregister.com/2025/07/08/browser_hijacking_campaign/' },
      { label: 'Infosecurity Magazine, July 2025', url: 'https://www.infosecurity-magazine.com/news/18-malicious-chrome-edge-extensions/' },
    ],
  },
  fngmhnnpilhplaeedifhccceomclgfbg: {
    name: 'EditThisCookie',
    checked: '2027-01-02',
    items: [
      { when: 'July 2024', text: 'The Chrome Web Store listed EditThisCookie, a cookie manager, with 2,000,000 users; its last update there, version 1.6.3, is dated July 24, 2024.' },
      { when: 'January 2025', text: 'SecurityOnline reported that the original EditThisCookie had been removed from the Chrome Web Store because it relied on Manifest V2, and that a lookalike named "EditThisCookie®" took its place with code that stole users\' cookies and posted phishing content through their social media accounts. It said the lookalike had about 30,000 installs before Google removed it, and that the original can still be downloaded from GitHub.' },
    ],
    sources: [
      { label: 'Chrome Web Store listing, archived July 2024', url: 'https://web.archive.org/web/20240726041715/https://chromewebstore.google.com/detail/editthiscookie/fngmhnnpilhplaeedifhccceomclgfbg' },
      { label: 'SecurityOnline, January 2025', url: 'https://securityonline.info/beware-fake-editthiscookie-extension-steals-user-data/' },
    ],
  },
};

export const historyEntries = () => Object.entries(HISTORY).map(([id, h]) => ({ id, name: h.name }));
export const historyFor = (id) => HISTORY[id] ?? null;
