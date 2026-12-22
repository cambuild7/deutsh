from piper import PiperVoice
import io,subprocess,json,wave
voice=PiperVoice.load("thorsten.onnx")
for i,line in enumerate(json.load(open('lib/audio.json'))):
 out=io.BytesIO()
 with wave.open(out,'wb') as f:voice.synthesize_wav(line,f)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-codec:a','libmp3lame','-b:a','64k',f'public/audio/{i}.mp3'],input=out.getvalue(),check=True)
 if i%20==0: print(i,flush=True)
