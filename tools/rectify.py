"""Track a screen-recorded Unity game view via the static editor UI and warp it flat.
usage: rectify.py src ref_time start end quad(x1,y1,...x4,y4) outW outH out.mp4 [crush]
"""
import sys, subprocess, cv2, numpy as np
from scipy.ndimage import gaussian_filter1d

src, rt, ss, to = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
quad = np.array([float(v) for v in sys.argv[5].split(',')], np.float32).reshape(4, 2)
W, H, out = int(sys.argv[6]), int(sys.argv[7]), sys.argv[8]
extra = sys.argv[9] if len(sys.argv) > 9 else ''

cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
def frame_at(t):
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000); return cap.read()[1]
ref = frame_at(rt); g_ref = cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY)
mask = np.full(g_ref.shape, 255, np.uint8); cv2.fillPoly(mask, [quad.astype(np.int32)], 0)
orb = cv2.ORB_create(4000, fastThreshold=10)
kr, dr = orb.detectAndCompute(g_ref, mask)
bf = cv2.BFMatcher(cv2.NORM_HAMMING)

cap.set(cv2.CAP_PROP_POS_MSEC, ss * 1000)
frames, corners, last = [], [], np.eye(3)
while True:
    ok, f = cap.read()
    if not ok or cap.get(cv2.CAP_PROP_POS_MSEC) / 1000 > to: break
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    kf, df = orb.detectAndCompute(g, None)
    Hm = None
    if df is not None:
        ms = [m for m, n in (p for p in bf.knnMatch(dr, df, k=2) if len(p) == 2) if m.distance < 0.78 * n.distance]
        if len(ms) > 25:
            a = np.float32([kr[m.queryIdx].pt for m in ms]); b = np.float32([kf[m.trainIdx].pt for m in ms])
            Hm, inl = cv2.findHomography(a, b, cv2.RANSAC, 3.0)
            if Hm is None or inl.sum() < 20: Hm = None
    if Hm is None: Hm = last
    last = Hm
    corners.append(cv2.perspectiveTransform(quad[None], Hm)[0])
    frames.append(f)
C = gaussian_filter1d(np.array(corners), sigma=4, axis=0, mode='nearest')
dst = np.float32([[0, 0], [W, 0], [W, H], [0, H]])
vf = f"hqdn3d=3:3:6:6,{extra}cas=0.55,eq=saturation=1.12:contrast=1.05,format=yuv420p"
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps),
                      '-i', '-', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '25', '-movflags', '+faststart', '-an', out],
                     stdin=subprocess.PIPE)
for f, c in zip(frames, C):
    M = cv2.getPerspectiveTransform(c.astype(np.float32), dst)
    p.stdin.write(cv2.warpPerspective(f, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).tobytes())
p.stdin.close(); p.wait()
print(out, len(frames), 'frames')
