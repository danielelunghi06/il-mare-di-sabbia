"""foglio.py CARTELLA USCITA [nomi]: provino a contatto"""
import sys, os, cv2, numpy as np
D, O, N = sys.argv[1], sys.argv[2], sys.argv[3:]
W, C = int(os.environ.get('W', 560)), int(os.environ.get('C', 2))
N = N or [f[:-4] for f in sorted(os.listdir(D)) if f.endswith('.jpg')]
I = []
for n in N:
    i = cv2.imread(os.path.join(D, n + '.jpg')); i = cv2.resize(i, (W, W * i.shape[0] // i.shape[1]), interpolation=cv2.INTER_AREA)
    cv2.putText(i, n, (8, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (0, 0, 0), 3); cv2.putText(i, n, (8, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (255, 255, 255), 1); I.append(i)
while len(I) % C: I.append(np.zeros_like(I[0]))
cv2.imwrite(O, np.vstack([np.hstack(I[k:k + C]) for k in range(0, len(I), C)]), [cv2.IMWRITE_JPEG_QUALITY, 88])
