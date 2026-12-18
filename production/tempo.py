"""The PM06 recording master. Render directly from the TTS cache, never from accelerated clips."""
import subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

PACE = 1.25
SAMPLE_RATE = 24000

def ffmpeg(*args, pcm=None):
    return subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y',*args],
                          input=pcm, stdout=subprocess.PIPE, check=True).stdout

def master(pcm, ratio, samples, out):
    # One pitch-preserving time stretch. Pad/trim the trailing silence to the sample clock.
    ffmpeg('-ar',str(SAMPLE_RATE),'-ac','1','-f','f32le','-i','pipe:0',
           '-af',f'atempo={ratio},apad=whole_len={samples},atrim=end_sample={samples}',
           '-b:a','112k',out,pcm=pcm.astype('<f4').tobytes())

def mix_prompts(jobs):
    def render(job):
        dest,(src,cut)=job
        # The optional cut is measured on the original spoken line.
        ffmpeg('-i',src,'-af',f'atrim=start={cut},asetpts=PTS-STARTPTS,atempo={PACE}',
               '-ar',str(SAMPLE_RATE),'-ac','1','-b:a','96k',dest)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(render,jobs.items()))
