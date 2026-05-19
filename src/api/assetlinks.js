export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-cache');
  res.json([{
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "app.vercel.heliosgreenlightsolar.twa",
      "sha256_cert_fingerprints": [
        "B3:F8:77:99:80:C9:70:A4:07:48:3A:36:85:61:34:B7:69:DE:3D:58:31:5B:0A:66:03:25:BF:06:2C:96:B3:9D"
      ]
    }
  }]);
}