import numpy as np, cv2, sys
src, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
h = np.fromfile(src, np.float32).reshape(n, n)
h = cv2.GaussianBlur(np.pad(h, 16, mode='wrap'), (0, 0), .8 * n / 1024 + .2)[16:-16, 16:-16]
k = 1024 / n * 0 + 1
dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * n / 1024 ; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * n / 1024
e = lambda v: np.clip(127.5 + 127.5 * v / .6, 0, 255)
z = np.clip(127.5 + h * 42, 0, 255)
print('pendenza max', np.abs(dx).max(), np.percentile(np.abs(dx), 90))
cv2.imwrite(out, np.dstack([z, e(dy), e(dx)]).round().astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])
