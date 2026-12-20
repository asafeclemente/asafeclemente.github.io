/* =====================================================================
   NOSSA HISTÓRIA — One-Way Salted SHA-256 Password Gate
   Zero plaintext passphrase stored here; only opaque SHA-256 digests.
   Locks internal photos, videos, narrations, and music until unlocked.
   ===================================================================== */

(() => {
  "use strict";

  const SESSION_KEY = "nh_unlocked_v1";
  const SALT = "nh2026::";

  const ALLOWED_HASHES = new Set([
    "03faaa916d83795019559c7ad3083b88d26744288e842848e948b4e2554fcbdf",
    "04040e1adeb5f9404916c15cef064f2ea27e211c405dba65bf65582f6dfda4e5",
    "070a8577fe7a4b47696ba595fabefe82fa419e54d55bde7d8adf2e4436e16a46",
    "073c3dbf6286d26c9ee0e59e7dac4c53f77c67f7bf262a6b1eca1dec078d3988",
    "077472b817f7ace574e46dff32771d2878a51603bb64007bbf68d99586d286fb",
    "0786589f2e3f9b1f165ec4e81a1e63171ee42f8587c7f6d57adec36d5094ee46",
    "07fbe1af0609ba8c0d180ca2b597dc0c8108e6b38ab71b2e0d7536707079a9f5",
    "08f595a3f71bf5eaee7515629b8d76c77f9075f1d8266242bff76c3365e3a204",
    "0b691443039ff87c01261d7f4d8fd14beb4d9b930034eb48447eb3883e91a74a",
    "0db3644ad8df30260579835fd26048acbf7602ed8e99471dafebc683d0c253f4",
    "0e141c91a5e26c66ed86716b0cf362d9b1dec566a7026dcfc90492e769a8f8fa",
    "0ff1cf5a8777f698d0e0317929100504c27e34924de089a7f507a466918ef191",
    "10c868ff1c7946e2964a84414a5238a6c55edd595626b523d9624a0ce481ed2f",
    "13c503a8dd9724e3f6fe47d5337dbe127aa2d8d44335f5f812fffaee1255fd17",
    "13fd2687a4aedcb547f039f28fe8e2ddcc741ea48bb35ae08f183ad4cb757f75",
    "18ff6d687494942613a1e3c93070745cd993c642b34170df6f4ca6691a9158ab",
    "193ae869dbb3f9ac2943e5f9e8b9b7093c50870012eee45a9b3b533e140c5b42",
    "1b77ea274b84fce03d5f1fe73ba393a78e8ecdcd8cd109dcf41f7dc7c1db5385",
    "1cf55a276efa2fea1e9271ef99213b03cefe97efeb4682e89cfa2210561ec0ff",
    "1f0f01499e0427c1af31fe42c1f6dc64864c7e779224a0a3accf9cc89b083f31",
    "1f547f16f800a91946c0e220c35d0a5014f950071c28c6f319eb2408882ce3cf",
    "1f73b1d162b520f8245b739a552b7f6742c254b1ff5ff53ab6c1e8d078b3ee83",
    "24ecd40c3a84d200a5444aba239d9306778dea24dfcf6cc24681fbe492cf92b1",
    "251e38ad9d34875021a50fe5867bd31149b923f0501cdf6e881c30257c7140da",
    "2e1530582c6e4d8ba62cf37ba3d965e9875ec4130a49295dd05a5ee2c5a8fbc0",
    "2e2acc3b974a4df2057cb09f6a79acd46a976918ee4335de4d29f7995af9779f",
    "3047dd5554eb9a9055717e2b8097da3d028e2c3e3ea7c5f92cc90d9398ad929f",
    "30e7c24f12f7e86553c691110062e3f9efd2295344bb47050d824ceaae3e4883",
    "3161dfcb095ffea1863cc20f4148e83b050bb72039ce95213bfc183e38b571cd",
    "33e22bc9c238f25317ec2c8d8342b1b05c8bfd23b8e35c9cc51c1fd686002733",
    "35a8784eac53831fd971cfe509079c2605e3d1d520245c7edce95bc4d608810e",
    "36baa95b2e581b6910436f100a253e735ae0b5e9220843ceb8589e623908b475",
    "36fd55d0aa340764219a56bdf6042585bb3d1fc882c7e5b9b6b67ea7f9c0cf97",
    "3a08be7db8e984a23b5fe690f2ff197ebb584d5e9af5c4b997168b89e0a8fc80",
    "3b1f9c303f4cff3171a5210f4189984390fb418fa47782f47af0071253ad5a2a",
    "3c599f2a2ad3892bd27e9f9404c938b6bc40703249e3f3e3dccbff0bb1f7a312",
    "3e1e4aaca5529430edc09de8daf56377dddd8c3bd0e98fea26de77b2cdaf4cd8",
    "3eb88f641d6f5ee793ac75efad4c922637c0a4e516f09d98909797c7f6973c3b",
    "3f8452cb3aac524100d713de7cf836a7ee25d3feccd30a28923f555c6eb27799",
    "3f87404d3917e58b3913640bae7e0337e3e690aa87fa6c74310c5d0e5fa7a309",
    "3fe98ee89b4845a0cf959c811f4f5a1c61171348d35419015e290531016e2ee5",
    "4445f2ce09cda04ed135bf7102051602496a6ad9e2ab5b08a749099d07e80b24",
    "44c87af4772b170aade0285f91aa462d715ffe599a7a2783c59ec1467b2013ee",
    "45e3e065d21720aaaf228b5fb5ef5664778fbc6a8224d0c8bebd5e4019af8c7c",
    "46083eddd04dff2f6ed2bc083ede85987517d517b6b02570b83d5f0207912789",
    "4aa7924ec46fbef6a939ca7442ece558b3a63a2fe3fae44ae787b21e05eff6c2",
    "4c10f28eb1d5229bc13dc2cf4793c2e760ab4eec7e6748478a18ba66df71cd8a",
    "4eabef3b6c706cf87015717b4f4c53d9a3089ec35d9a39b9b42bccb0b2ce514c",
    "5149430815761a6bf7a95ec8e4231d5ccc2859a1c074a80423155b04c8cb552a",
    "51bbefbe608bd008a812308657abdc8778d7b80e06c94bdf164e289f51a1c8cb",
    "541e9e5866c8a3cec7ca6d6f995590b75adc2514acc4c0edd4a41fcafa422894",
    "547518b943be38fa45f438da11d696c0d43c6595c3da96ff771478d5813b0e2a",
    "548bf32ceb34b1e2189c52e1fd8d8c169da161824f4ea255ae26765d961b196f",
    "58c8803d5081513e1b4b86eeae831b00b95e2314685e06cca3b01ef1b1d9b06e",
    "58cf67cc2577f8a9c998229bc1e064108aeeff8b29bfb7c2ad0ccedfee7c0f7f",
    "5a71188a07475ef3f0ee8c88b3cd7d9bb234b92ec83dbdb629f7ef482576d8a0",
    "5aa8041151ffe2b6cd34a770418c14000180e83dac270094fe33d94c71fc5ff9",
    "5c175a83b7d29ff178c06932eef9d085f296885376307d1619874013c4ae65f7",
    "5c321c24a4b162e4279e383d96257f46835b161bb96e56beed765731eccf93ea",
    "62ddaad59fb69ac09c203e83149d60b33369f6ae0d32b53c268177bee214d0d6",
    "64796431353047dde8b6ddbf44fb5a2d4e9e670b3ea1c6687b4db4b65badae83",
    "66ac8c5b1a857590bcb7896c7be9b1fc6dbb44277e88d00408f3c6fa383d7536",
    "677136041bf5dfa41dce31c328dd682d86bd41e0d19e214315cb8a4b46d5c807",
    "67bf6c002bff1957fb0e4f126b7ad9849e2bc0f5c06f9a040c5466981cc6e1db",
    "7069dba25038254b8c8e77f405d1f1847ac1d81722d67756f282dd544ce31532",
    "707bdf65d745ffc58f7d31b840bc89185c4db5200c889d47e9189874fb5b220b",
    "70fabe3f3d2b1acc30b1ef6ecb9270ba779ad733e7eef43307af2004d8c9d74f",
    "7258bf37216b4b5e1d17fe2cd6b6366475fdc552d633287eeaddd8b9f395478f",
    "74d56de9e15712796c5fbd80459d415e322cc173e7813abe023764aa0bccaa07",
    "74ea644eefae320e615d4ce5c3a0bba5bc7690021f3d7e71d34824cedf6f7c94",
    "75c4f469778959b89224567325f1f17488dccc60c6fdc8a469ef18b7ef4e004a",
    "774cb4dc8736d8330bf9b2d2d925154c2bbede498228c9e704045a1543d0e3ee",
    "7ae2e146e8668e88a6e6519d3473378dc4782b18ebdcf410ca772fc9a6b2a9c0",
    "7c2b7be6b9923ccc77119368b4d9fb0f951883f22740600f4501089dc0f11900",
    "7d10cdda3d43f47ccfbf07a498197ecd5608f2eb32ecdeee4ba648e434f12ec0",
    "7db0a4b6af4a6b36cf0bacb0538323e25ba990bb309e8af6ff96fe39c3fb4f94",
    "7edb3c35653b779f7574c697f742068f0220e8c808ff8cb74ac3c4fb4c4fbb26",
    "81d6a234ba4d541f3eeb315ed7be9c443a1c6787c1f43b087ab2bd2582683f4c",
    "85539a63c13f01c06a451e9bb164c94dba4443054ca113a300aff3f9673e007e",
    "86b191f9c1a25ed82a82429192d1776392493a362d6024c2b3ee8f22086419c8",
    "884e79c1e895ee5c4e123243276a1e5a6271712229506adb46d9bf9414656573",
    "8896674fbf8a5d97895ba56bcee16154e3acd4b9c3e0ec5cd73181a0aac4031a",
    "8979ab8558b4a2166e1b990c7c5a6f3c67945821b5b4038a8fd82976ac7474ef",
    "8abe721024a3959d84b3b1446b6a45ca34c76678b3cff0a2b6e2ac316d8a1c9f",
    "8ac1233640e167b38ef6f7663b00f7886aefdc1b026f8df6c363ca3fc4d6604b",
    "8cb243cc09d13accddd5d910c79be87145afee7edaac7dd2a01809e9594b41d5",
    "8f45659e3d63b6c27f2a6ed1fc36bf64fc31279fba8440e589134e64889870f7",
    "8f850fb014e336b36441d4636bdf98ef69bfb12342776f58dce67c2bef003517",
    "9bdc82ee5708382cbf64a1a13d6fe6306ff9d1f716b0555e948f02e75e618409",
    "9c09a98f18aa5cde8631c37f63f8fb6fbdf7dc731c3a8a02d9f3f810383dd263",
    "9e4514f481258522dceb5b54a3f52181260e33ac4b631d0e34d1d1a6a7f08fa9",
    "a131fbeba579464880eb1cc908923b01f1212b8cf4aba9ea9e296d35a850815f",
    "a2c9448ee7b557f51997828677df69c50b912bfb7187d6404b66d6aad62d6f61",
    "a3895c2e7e7c1172d0b379396df00cab0e82cf153b4af22ece36c5b41f015f65",
    "a65883b0e4502a3f737a9e85fb179b224357e87147d066d35e1e78235667ea38",
    "a778d40dc69aaaef2151ec10a4f14749148997c18b246eb53a1d6b18d0d266a4",
    "a810ddd93fb35dfd063e669ab0043aaf1343abec2ad9890d025dcaa38c8b0316",
    "ac09ca23e5e64c152bc518c2331db5b427e2bcfdf7cca3c282cbc3f1b450c997",
    "ad72d4c342e62c32dcd27d96f06a651675a5d602dc18b9ecf059c00f8db919aa",
    "ad794ba36d0ab3ac7d1ed2dd92a0c96ad2cf5d066bed0272f372fc94f7332782",
    "ae8641c8f356a3d8fbefeb074187fde5630a1f967b818b06384b8fe4433f4fc0",
    "af60667d6c032e6e7f4c6588b30fc0b886fd646631a53d51754290ae24cf21c5",
    "b2a5534089d6f821bbd4dcc65db5b3803a0a0d66f9f4511626137a6ae4a974d3",
    "b583bc1ba1632eb710bd65dcd96671a092fa6a8708e8a16acb37ed0734fdab5d",
    "b62b961dc77434e0ecdc3142b51b2f4f764d607563d0bc2c0c686b59978526d8",
    "b7006e69feb9c703efe0a688372bc050bbccc09883ec6ab111ff696a44bfdb0f",
    "ba0165e4c7e286b7d08f7115668a12f10c155e27cbd1d837b68def4d8bcd275b",
    "badebfaf7040a4be414150eaf22b01aeffc69f136c70c828bf2ca6a13f18021f",
    "bb49e34e734f02ed92fbf31c201b567d39a82ef0faafdf84a7d6a81a0e0437c9",
    "bcc2d77a71db2d91ccf43fd57550908148b67763e2f38875e47a7b5987a054a2",
    "bce4ae9504e8fd931befaf3b5d599867b7ab50271e6fb611c35933930a50e020",
    "c00ecf9be49e21970bd667ce5d254c501367bf9ec7caeea1bfe32c7f690f491a",
    "c17720ddc4eb79c2c8505e888c0ff3d63c720637079e355d8acf8064022403b2",
    "c2b8ee697f790eefd5dcadbfab112c1e26054d11e4f6dea1a1bc80ad36ee6b68",
    "c304f020b8bfcbfbf87fbb1e26db86f81939871ec917d327be050b6923d4f677",
    "c316a392f4869d4b892a3dcb7c2d9feafcd798d82a63726708ef89d12f5f83a4",
    "c493fdfd9b6be97f12cf68544019635a5b3fcfacb2c3756c3d1bb7d4b42595d3",
    "c524c3135bcb8408ed7abe06076cc8c3cc3de3a98eb3a00d42bf968f86ad5377",
    "c5865a2426168a6285205116b6939c10865f0f5fbc07215bb68386a8c8e5d7cf",
    "c7022123e872c717c68b6fa2224e2747396d641856bd402ea6a5c4a615ac6d69",
    "c7a0488a2a96ef2a69012fc1fc84f240f129c8e9917bcf1505b34c27d42c5420",
    "c90bd4a931d39d20543f11bf4e591ad91402bf290be06d072f3ddf802006da6a",
    "c99d802dff48fa5c65a657aee965d08af98a974d81350994b74005ac3c166a7c",
    "cab40cea3f0ce11513bf3dbcebc0c21aaf9df22e57b6de868d4de022cfa8fccc",
    "cdb285118cfbcd9e2df5d06f63656bfb44c7c07ffd3ca4f686ef033c8d952ec7",
    "d1b3bd0283a0e0ea6f5fb5cb1aba83b1586d5075881e02ce20228e7e1d2ce1e8",
    "d1f277eeb324dfa90818dae7c63f33bc941eff79f32cf1d15f15ca35541e104c",
    "d3660905c24ae7c7843ff9cd06c21a510f1056128b13fa73f2b1087fc47767b3",
    "d42410a7efda9a79521a996f27a1bab58af61ed411b8ac9d5b627526ab626718",
    "d44d0c52875d8b40fbbf63ec6930d244bb80910ff2ca2aa029776e0ce4cd4f35",
    "d55c3d36cc3a688d78f5642d60b256cf7823f4a7578d0c0148a7aeea41ac8464",
    "d8a5f047e45968b70360875782ca9fa2a4fd721a795dab4cd7afd9c0aec64245",
    "d9c324b786046c733bba30fae676ddb3b8b79d7ac1f4e68b6c8680c17b4704f1",
    "d9d1e982b60084cc519a69afae7b322946079b791dfd616c01a24d73ad0acad0",
    "da53862a17407bdb709dc327f2e05b4a3c398740bebe4d69b30b0995584fc8eb",
    "dc1a6e50454a4d052cc233db32ed3b6fdc682a2ca099f20acfb72f3642f7012a",
    "df8397071c943a48c8a3a70e2b6c04521306c22c99aa71291c1bda604a829f19",
    "e116dad7f1d2e6bd6528fffbf058b727e8ad193a09decb39ccb1b07f4163ef18",
    "e421092db984007977757c2916578ac8bb5f68a3d8e4ae407059780d7ffa67c0",
    "e5366729351a930cde08234e9401ec4bb8eb231faab64799890cb11f4a466d1e",
    "e7b0b870cb6e6258cd96f55675af6c52fbbfb703fb2b9ed1095419cc1e41e833",
    "e80183ecbfd6d1a0df5007d1af1c007e06616d0899cccd913a46177cd6acc8e0",
    "e9351c064351082a80e5c521a2a4c71ccfce2eee16fe4cff6e40925b49b07270",
    "e9930ad2d328f6b0596e96a64a78863caf3d97fa89227586dc32bd95ee684162",
    "e9df761d5eaf04e0225cc5b0980225e8c6f578908d0052e1b55ae4c45e59a514",
    "eda46d7104e6c2a6a42247a0a1b9299a873b04d9bdf1331c52fd02f3a22ce8a7",
    "f2152c794c559ddcacf19f257a3f31776c4aef80c1844fcb1ba1740261ce24f1",
    "f33c2c596ef9613bd012a590826b9b904e133d8ef975cd8106e598cac3ba401c",
    "f48d759a4cb131c11b0cbd1189522f3b7a129ecbe33431da04196b64e9cbdd9e",
    "f4ed8129007fdac7dffc7de4410343be9d1da351dfa26257fa743c09ef086459",
    "f5e17a776eb31cece8da52fc7bcd923878b7aec4b24e471c74da7ec5153da69c",
    "f6ae3c9d273e30c2cd41160218a567462784a3a5861b9ccc69c7e6ea3bc5e976",
    "f7c6e570ba907f4d783f9a84917c51ae77807673bb44efe75652e57392410b94",
    "facd67e00ad818d2f953beb5224ee4bc7b553e974b4abdb928c4423e8dad7204",
    "fad3fc35ff071e59206fa36e581621171895c9c0281bb28df7fcfb19fc735543",
    "faf39b763873529af61f64b3badaec5aa1c384b5b32d8f127216f41b77b2cd4b",
    "fbb8a390fc7aa1c20fde784bad0e052279c55d201fa99aa0959a36a4c59f1832",
    "fcfc75a19d47380a1ff4d3c2f9eb091479f7fab3867874c4ed93f8039ef9e4b9",
    "fd360294b52bf33644e5b343b8bc357c1eab265d189400d47cd8c77e1b0aec20",
    "ff1f0b8d1f941d25f8031ce3507901856644f5f1cbeb86cadc491900b0402c34"
  ]);

  function normalizeInput(raw) {
    return String(raw || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/(.)\1+/g, "$1");
  }

  // Pure-JS SHA-256 fallback (for http://, LAN IP, or file:// where SubtleCrypto is absent)
  function sha256Fallback(str) {
    function rrot(n, x) { return (x >>> n) | (x << (32 - n)); }
    const K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    let H = [
      0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,
      0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19
    ];
    const utf8 = unescape(encodeURIComponent(str));
    const bytes = [];
    for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 0x100000000);
    const lo = bitLen >>> 0;
    bytes.push((hi>>>24)&0xff,(hi>>>16)&0xff,(hi>>>8)&0xff,hi&0xff);
    bytes.push((lo>>>24)&0xff,(lo>>>16)&0xff,(lo>>>8)&0xff,lo&0xff);

    const W = new Array(64);
    for (let i = 0; i < bytes.length; i += 64) {
      for (let t = 0; t < 16; t++) {
        W[t] = (bytes[i+t*4]<<24)|(bytes[i+t*4+1]<<16)|(bytes[i+t*4+2]<<8)|bytes[i+t*4+3];
      }
      for (let t = 16; t < 64; t++) {
        const s0 = rrot(7,W[t-15]) ^ rrot(18,W[t-15]) ^ (W[t-15]>>>3);
        const s1 = rrot(17,W[t-2]) ^ rrot(19,W[t-2]) ^ (W[t-2]>>>10);
        W[t] = (W[t-16] + s0 + W[t-7] + s1) | 0;
      }
      let [a,b,c,d,e,f,g,h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = rrot(6,e) ^ rrot(11,e) ^ rrot(25,e);
        const ch = (e & f) ^ ((~e) & g);
        const t1 = (h + S1 + ch + K[t] + W[t]) | 0;
        const S0 = rrot(2,a) ^ rrot(13,a) ^ rrot(22,a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = [
        (H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,
        (H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0
      ];
    }
    return H.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }

  async function sha256Hex(str) {
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        const buf = new TextEncoder().encode(str);
        const digest = await window.crypto.subtle.digest("SHA-256", buf);
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      }
    } catch {}
    return sha256Fallback(str);
  }

  async function verifyPhrase(raw) {
    const norm = normalizeInput(raw);
    if (!norm) return false;
    const digest = await sha256Hex(SALT + norm);
    return ALLOWED_HASHES.has(digest);
  }

  function isUnlocked() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markUnlocked() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {}
  }

  function hydrateLockedMedia() {
    const bgMusic = document.getElementById("bgMusicEl");
    if (bgMusic && bgMusic.dataset.lockedSrc) {
      bgMusic.setAttribute("src", bgMusic.dataset.lockedSrc);
      bgMusic.removeAttribute("data-locked-src");
      bgMusic.setAttribute("preload", "auto");
      bgMusic.load();
    }
    const stage = document.getElementById("stage");
    if (!stage) return;
    stage.querySelectorAll("[data-locked-poster]").forEach((el) => {
      el.setAttribute("poster", el.dataset.lockedPoster);
      el.removeAttribute("data-locked-poster");
    });
    stage.querySelectorAll("[data-locked-src]").forEach((el) => {
      el.setAttribute("src", el.dataset.lockedSrc);
      el.removeAttribute("data-locked-src");
    });
  }

  // Modal references
  const modalEl = document.getElementById("authModal");
  const cardEl = document.getElementById("authCard");
  const closeBtn = document.getElementById("authClose");
  const formEl = document.getElementById("authForm");
  const inputEl = document.getElementById("authInput");
  const errEl = document.getElementById("authError");
  const submitBtn = document.getElementById("authSubmit");

  let pendingOnSuccess = null;
  let pendingOnBeforeVerify = null;
  let checking = false;

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
  }

  function showError(msg) {
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.remove("hidden");
    }
    if (cardEl) {
      cardEl.classList.remove("is-shaking");
      void cardEl.offsetWidth;
      cardEl.classList.add("is-shaking");
    }
  }

  function requireUnlock(opts) {
    const onSuccess = typeof opts === "function" ? opts : opts && opts.onSuccess;
    const onBeforeVerify = typeof opts === "object" && opts ? opts.onBeforeVerify : null;

    if (isUnlocked()) {
      hydrateLockedMedia();
      if (onBeforeVerify) onBeforeVerify();
      if (onSuccess) onSuccess();
      return;
    }

    pendingOnSuccess = onSuccess || null;
    pendingOnBeforeVerify = onBeforeVerify || null;

    if (!modalEl) return;
    modalEl.classList.remove("hidden");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    setTimeout(() => {
      if (inputEl) inputEl.focus();
    }, 80);
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modalEl) {
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });
  }

  if (formEl) {
    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (checking) return;
      const val = inputEl ? inputEl.value : "";
      if (!val.trim()) {
        showError("digite a frase secreta primeiro 😉");
        if (inputEl) inputEl.focus();
        return;
      }

      // Unlock AudioContext synchronously inside the user submit gesture!
      if (pendingOnBeforeVerify) {
        try { pendingOnBeforeVerify(); } catch {}
      }

      checking = true;
      if (submitBtn) submitBtn.disabled = true;
      const ok = await verifyPhrase(val);
      checking = false;
      if (submitBtn) submitBtn.disabled = false;

      if (ok) {
        markUnlocked();
        hydrateLockedMedia();
        closeModal();
        const cb = pendingOnSuccess;
        pendingOnSuccess = null;
        pendingOnBeforeVerify = null;
        if (cb) cb();
      } else {
        showError("hmm… não bateu! tenta escrever a frase secreta certinha 😉");
        if (inputEl) {
          inputEl.focus();
          inputEl.select();
        }
      }
    });
  }

  window.StoryAuth = {
    isUnlocked,
    requireUnlock,
    hydrateLockedMedia,
    closeModal,
    _verify: verifyPhrase,
    _sha256Fallback: sha256Fallback,
    _normalize: normalizeInput,
  };
})();
