"""B17 课程版的推床轨迹重放。Python 3.10+，无第三方依赖。

COMMON 至 GROUND 取自 relay_transfer.py，Track 取自 vault_transfer.py。
用标准库的三维向量替换运行时依赖，最后将采样点与记录的 CSV 对照。
"""
import bisect
import csv
import math
from pathlib import Path
from typing import NamedTuple


class V(NamedTuple):
    x: float
    y: float
    z: float

    def __add__(self, b):
        return V(self.x + b.x, self.y + b.y, self.z + b.z)

    def __sub__(self, b):
        return V(self.x - b.x, self.y - b.y, self.z - b.z)

    def __mul__(self, scale):
        return V(self.x * scale, self.y * scale, self.z * scale)


def length(v):
    return math.hypot(*v)


def unit(v):
    return v * (1.0 / length(v))


def bound(x, lo, hi):
    return min(hi, max(lo, x))


def lerp(a, b, f):
    return a + (b - a) * f


COMMON=[(2392,150),(2088,150),(1897,154),(1788,190),(1650,327),(1564,399)]
SHORT=COMMON+[(1421,450),(1120,439),(600,436),(330,434),(-85,436),(-240,433),(-370,360),(-412,257),(-421,94),(-421,25)]
SOUTH=COMMON+[(1439,492),(1370,594),(1354,691),(1315,767),(1250,797),(1156,803),(978,841),(742,871),(259,871),(-182,865),(-321,825),(-410,737),(-445,633),(-411,430),(-406,300),(-419,142),(-421,25)]
GROUND=[(-221,0),(50,0),(654,24),(1095,40)]

class Track:
    """Sample a centripetal spline by length, including its return trip."""
    def __init__(self,z,points):
        pts=[V(x,y,z) for x,y in points]
        padded=[pts[0]*2-pts[1]]+pts+[pts[-1]*2-pts[-2]]
        at=[pts[0]];s=[0.]
        for i in range(1,len(padded)-2):
            a,b,c,d=padded[i-1:i+3]
            t=[0.]
            for l,r in [(a,b),(b,c),(c,d)]:t.append(t[-1]+math.sqrt(length(l-r)))
            n=max(24,int(length(c-b)/11.))
            for j in range(1,n+1):
                x=lerp(t[1],t[2],j/n)
                mix=lambda a,b,p,q:lerp(a,b,(x-t[p])/(t[q]-t[p]))
                h1=mix(a,b,0,1);h2=mix(b,c,1,2);h3=mix(c,d,2,3)
                v=mix(mix(h1,h2,0,2),mix(h2,h3,1,3),1,2)
                s.append(s[-1]+length(v-at[-1]));at.append(v)
        self.at=at;self.s=s;self.total=s[-1]
    def spot(self,x):
        x=bound(x,0.,self.total);i=bisect.bisect_left(self.s,x)
        if i==0:return self.at[0]
        return lerp(self.at[i-1],self.at[i],(x-self.s[i-1])/(self.s[i]-self.s[i-1]))
    def frame(self,x):
        a=self.spot(x)
        f=unit(self.spot(x+64)-self.spot(x-64))
        return a,f

def check_track(key, points):
    path = Track(0, points)
    data = Path(__file__).resolve().parent.parent / "data" / (key + ".csv")
    errors = []
    with data.open(encoding="utf-8-sig", newline="") as stream:
        rows = csv.reader(stream)
        next(rows)
        for s, x, y in rows:
            expected = V(float(x), float(y), 0.0)
            errors.append(length(path.spot(float(s)) - expected))
    if not errors or max(errors) > 0.1:
        raise ValueError(f"{key}: trajectory differs by over 1 mm")
    print(f"{key}: {path.total / 100:.2f} m, {len(errors)} samples, max error {max(errors):.4f} cm")


if __name__ == "__main__":
    check_track("main", SHORT)
    check_track("service", SOUTH)
    print(f"ground: {Track(0, GROUND).total / 100:.2f} m")