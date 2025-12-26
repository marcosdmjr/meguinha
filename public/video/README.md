# Asset de Vídeo

⚠️ **VÍDEO OBRIGATÓRIO**: Adicione o arquivo `campaign.mp4` nesta pasta.

**Especificações recomendadas:**
- Formato: MP4 (H.264)
- Proporção: 9:16 (vertical/mobile)
- Resolução: 1080x1920px
- Duração: 30-60 segundos
- Tamanho máximo: 10MB (otimizado para web)
- Codec de áudio: AAC

**Como otimizar com FFmpeg:**
```bash
ffmpeg -i input.mp4 \
  -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2" \
  -c:v libx264 -crf 23 -preset medium \
  -c:a aac -b:a 128k \
  -movflags +faststart \
  campaign.mp4
```

**Alternativa temporária:**
Use um vídeo de stock gratuito de sites como:
- Pexels Videos (https://www.pexels.com/videos/)
- Pixabay Videos (https://pixabay.com/videos/)

Procure por vídeos verticais (9:16 ou portrait).

**IMPORTANTE**: Sem este arquivo, a seção de vídeo não funcionará corretamente.
