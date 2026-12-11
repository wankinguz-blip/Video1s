import html
import struct
import sys


class ABX:
    def __init__(self, data):
        self.data = data
        self.pos = 0
        self.strings = []
        if self.take(4) != b"ABX\x00":
            raise ValueError("not ABX")

    def take(self, n):
        value = self.data[self.pos:self.pos + n]
        if len(value) != n:
            raise EOFError
        self.pos += n
        return value

    def number(self, fmt):
        return struct.unpack(fmt, self.take(struct.calcsize(fmt)))[0]

    def utf(self):
        size = self.number(">H")
        return self.take(size).decode("utf-8", errors="replace")

    def interned(self):
        ref = self.number(">H")
        if ref == 0xFFFF:
            value = self.utf()
            if len(self.strings) < 0xFFFF:
                self.strings.append(value)
            return value
        return self.strings[ref]

    def value(self, kind):
        if kind == 0x00:
            return None
        if kind == 0xC0:
            return "true"
        if kind == 0xD0:
            return "false"
        if kind == 0x20:
            return self.utf()
        if kind == 0x30:
            return self.interned()
        if kind in (0x40, 0x50):
            return self.take(self.number(">H")).hex()
        if kind in (0x60, 0x70):
            return self.number(">i")
        if kind in (0x80, 0x90):
            return self.number(">q")
        if kind == 0xA0:
            return self.number(">f")
        if kind == 0xB0:
            return self.number(">d")
        raise ValueError(f"unknown type {kind:#x}")

    def decode(self):
        output = []
        depth = 0
        while self.pos < len(self.data):
            event = self.number("B")
            token, kind = event & 0x0F, event & 0xF0
            if token == 15:
                name = self.interned()
                value = self.value(kind)
                output[-1] = output[-1][:-1] + f' {name}="{html.escape(str(value), quote=True)}">'
            elif token in (2, 3):
                name = self.interned()
                if token == 3:
                    depth -= 1
                output.append("  " * depth + (f"<{name}>" if token == 2 else f"</{name}>"))
                if token == 2:
                    depth += 1
            elif token in (4, 5, 7, 8, 9, 10):
                text = self.utf()
                output.append("  " * depth + html.escape(text))
            elif token == 6:
                output.append("  " * depth + "&" + self.utf() + ";")
            elif token not in (0, 1):
                raise ValueError(f"unknown token {token} at {self.pos - 1:#x}")
        return "\n".join(output)


for path in sys.argv[1:]:
    print(f"=== {path} ===")
    print(ABX(open(path, "rb").read()).decode())
