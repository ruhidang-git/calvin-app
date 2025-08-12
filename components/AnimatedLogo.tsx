import React from 'react';
import { View, StyleSheet, useColorScheme } from 'react-native';
import { WebView } from 'react-native-webview';

interface AnimatedLogoProps {
  width?: number;
  height?: number;
}

export function AnimatedLogo({ width = 200, height = 200 }: AnimatedLogoProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const logoHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Three Logo</title>
        <style>
            body {
                margin: 0;
                padding: 0;
                background: transparent;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
            }
            
            .logo-square {
                width: ${width}px;
                height: ${height}px;
                background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%);
                border-radius: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            }
            
            .logo {
                display: flex;
                gap: 8px;
                align-items: end;
            }
            
            .bar {
                width: 16px;
                border-radius: 8px;
                animation: bars 1.5s infinite ease-in-out;
            }
            
            .bar:nth-child(1) {
                height: 60px;
                background: linear-gradient(180deg, #ff00ff, #8000ff);
                animation-delay: 0s;
            }
            
            .bar:nth-child(2) {
                height: 80px;
                background: linear-gradient(180deg, #00ffff, #0080ff);
                animation-delay: 0.3s;
            }
            
            .bar:nth-child(3) {
                height: 45px;
                background: linear-gradient(180deg, #ffff00, #ff8000);
                animation-delay: 0.6s;
            }
            
            @keyframes bars {
                0%, 100% { transform: scaleY(1); }
                50% { transform: scaleY(1.2); }
            }
        </style>
    </head>
    <body>
        <div class="logo-square">
            <div class="logo">
                <div class="bar"></div>
                <div class="bar"></div>
                <div class="bar"></div>
            </div>
        </div>
    </body>
    </html>
  `;

  return (
    <View style={[styles.container, { width, height }]}>
      <WebView
        source={{ html: logoHtml }}
        style={styles.webview}
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        bounces={false}
        scalesPageToFit={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 20,
  },
  webview: {
    backgroundColor: 'transparent',
  },
});