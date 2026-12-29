"""Dice se una schermata è rimasta vuota: legge un BMP e misura quanto pesa il colore più comune.

Serve al flusso App iOS, che la prepara con `sips -s format bmp -Z 200`. Uno schermo bianco o nero
con la sola barra dell'ora sta sopra il 97 %. Senza dipendenze.
"""
import struct
import sys
from collections import Counter

LIMITE = 0.97


def colore_piu_comune(dati):
    if dati[:2] != b'BM':
        raise ValueError('non è un BMP')
    inizio, = struct.unpack_from('<I', dati, 10)
    larghezza, altezza, _, bit = struct.unpack_from('<iiHH', dati, 18)
    if bit not in (24, 32):
        raise ValueError(f'BMP a {bit} bit non previsto')
    passo, riga = bit // 8, (larghezza * bit + 31) // 32 * 4
    colori = Counter()
    for y in range(abs(altezza)):
        for x in range(larghezza):
            p = inizio + y * riga + x * passo
            colori[tuple(v >> 4 for v in dati[p:p + 3])] += 1
    return colori.most_common(1)[0][1] / sum(colori.values()), len(colori)


if __name__ == '__main__':
    quota, quanti = colore_piu_comune(open(sys.argv[1], 'rb').read())
    vuota = quota > LIMITE
    print(f"::{'error' if vuota else 'notice'}::Schermata {'vuota' if vuota else 'viva'}: "
          f"{quanti} colori, il più comune copre il {quota:.0%}.")
    sys.exit(vuota)
