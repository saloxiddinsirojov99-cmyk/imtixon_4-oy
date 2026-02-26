from pathlib import Path

# Improved comment stripper that walks through the text and removes
# single-line (//) and block (/* */) comments while correctly skipping
# over string and template literals so that URLs or other text containing
# '//' are preserved.

def strip_comments(text: str) -> str:
    result = []
    i = 0
    length = len(text)
    # tracking states
    in_single = False
    in_double = False
    in_backtick = False
    escape = False

    while i < length:
        ch = text[i]

        if escape:
            # previous char was backslash, just copy and reset escape
            result.append(ch)
            escape = False
            i += 1
            continue

        if in_single:
            if ch == "'":
                in_single = False
            elif ch == "\\":
                escape = True
            result.append(ch)
            i += 1
            continue

        if in_double:
            if ch == '"':
                in_double = False
            elif ch == "\\":
                escape = True
            result.append(ch)
            i += 1
            continue

        if in_backtick:
            if ch == '`':
                in_backtick = False
            elif ch == "\\":
                escape = True
            result.append(ch)
            i += 1
            continue

        # not in string: check for string start
        if ch == "'":
            in_single = True
            result.append(ch)
            i += 1
            continue
        if ch == '"':
            in_double = True
            result.append(ch)
            i += 1
            continue
        if ch == '`':
            in_backtick = True
            result.append(ch)
            i += 1
            continue

        # not in string: check for comments
        if ch == '/' and i + 1 < length:
            nxt = text[i + 1]
            if nxt == '/':
                # skip until end of line
                i += 2
                while i < length and text[i] != '\n':
                    i += 1
                continue
            if nxt == '*':
                # skip until closing */
                i += 2
                while i + 1 < length and not (text[i] == '*' and text[i+1] == '/'):
                    i += 1
                i += 2
                continue
        # otherwise just copy
        result.append(ch)
        i += 1
    return ''.join(result)


def process_file(path: Path):
    text = path.read_text(encoding='utf-8')
    new_text = strip_comments(text)
    if new_text != text:
        path.write_text(new_text, encoding='utf-8')
        print(f"Stripped comments from {path}")


def main():
    root = Path(__file__).parent / 'src'
    for ts in root.rglob('*.ts'):
        process_file(ts)


if __name__ == '__main__':
    main()
