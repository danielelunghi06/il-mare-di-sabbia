"""affianca.py PRIMA DOPO USCITA [nomi]: mette a coppie le foto con lo stesso nome (prima a sinistra)"""
import sys, os, cv2, numpy as np
A, B, O, N = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
W = int(os.environ.get('W', 590))
N = N or [f[:-4] for f in sorted(os.listdir(B)) if f.endswith('.jpg') and os.path.exists(os.path.join(A, f))]
R = []
for n in N:
    r = []
    for d, t in ((A, 'prima'), (B, 'dopo')):
        p = os.path.join(d, n + '.jpg')
        i = cv2.imread(p) if os.path.exists(p) else np.zeros((820, 1180, 3), np.uint8)
        i = cv2.resize(i, (W, W * i.shape[0] // i.shape[1]), interpolation=cv2.INTER_AREA)
        cv2.putText(i, f'{n} {t}', (8, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (0, 0, 0), 3); cv2.putText(i, f'{n} {t}', (8, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (255, 255, 255), 1)
        r.append(i)
    R.append(np.hstack(r))
cv2.imwrite(O, np.vstack(R), [cv2.IMWRITE_JPEG_QUALITY, 88])
