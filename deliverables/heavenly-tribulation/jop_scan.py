#!/usr/bin/env python3
import sys

from capstone import Cs, CS_ARCH_X86, CS_MODE_64
from pwn import ELF


libc = ELF(sys.argv[1], checksec=False)
md = Cs(CS_ARCH_X86, CS_MODE_64)
calls = {
    b"\xff\xd0": "rax", b"\xff\xd1": "rcx", b"\xff\xd2": "rdx",
    b"\xff\xd3": "rbx", b"\xff\xd5": "rbp", b"\xff\xd6": "rsi",
    b"\xff\xd7": "rdi", b"\x41\xff\xd0": "r8", b"\x41\xff\xd1": "r9",
    b"\x41\xff\xd2": "r10", b"\x41\xff\xd3": "r11", b"\x41\xff\xd6": "r14",
    b"\x41\xff\xd7": "r15",
}

for segment in libc.executable_segments:
    data = segment.data()
    base = segment.header.p_vaddr
    for encoding, register in calls.items():
        start = 0
        while True:
            offset = data.find(encoding, start)
            if offset < 0:
                break
            start = offset + 1
            instructions = list(md.disasm(data[offset:offset + 40], base + offset))
            if not instructions or instructions[0].mnemonic != "call":
                continue
            sequence = []
            for instruction in instructions[:8]:
                sequence.append(f"{instruction.mnemonic} {instruction.op_str}".strip())
                if len(sequence) > 1 and instruction.mnemonic == "jmp":
                    print(hex(base + offset), register, " ; ".join(sequence))
                    break
                if len(sequence) > 1 and instruction.mnemonic in {"call", "ret", "iretq"}:
                    break
