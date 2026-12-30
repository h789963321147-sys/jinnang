# 把詩庫切成四份放進 docs/，網頁可以同時下載
import sys
s = open(sys.argv[1], encoding='utf8').read(); k = -(-len(s) // 4)
for i in range(4): open(f'{sys.argv[2]}/poems{i + 1}.txt', 'w', encoding='utf8', newline='').write(s[i * k:(i + 1) * k])
