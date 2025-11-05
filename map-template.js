import Config from "react-native-config";

export default ` <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>TomTom Map</title>
        <link rel='stylesheet' type='text/css' href='https://api.tomtom.com/maps-sdk-for-web/cdn/6.x/6.13.0/maps/maps.css'/>
        <style>
          html, body, #map { margin: 0; padding: 0; width: 100%; height: 100% }
        </style>
      </head>
      <body>
        <div id='map'></div>
        <script src='https://api.tomtom.com/maps-sdk-for-web/cdn/6.x/6.13.0/maps/maps-web.min.js'></script>
        <script>
          tt.setProductInfo('TomTom Maps React Native Demo', '1.0');
         const map = tt.map({
                key: '${Config.TOM_TOM_MAPS_KEY}',
                container: 'map',
                center: [-121.913, 37.361],
                zoom: 13,
                // style: 'https://api.tomtom.com/map/1/sprite/20.0.0-8/metadata.json',
              });
          
          // Fallback: Force dark theme if not applied
          map.on('load', function() {
            if (!map.getStyle().name.includes('night')) {
            //   map.setStyle('tomtom://vector/1/main-night');
            }
          });
          
          map.on('dragend', function() {
            const center = map.getCenter();
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                longitude: center.lng,
                latitude: center.lat
              }));
            }
          });
        </script>
      </body>
    </html>
`;
