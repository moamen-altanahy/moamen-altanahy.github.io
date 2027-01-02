"""Retired: CVs are the user's own files.

The five CV PDFs in cv/ (and the copies in cv/no-contact/) are maintained by
hand by the user and published verbatim. Nothing in this repo may regenerate,
reword or overwrite them, so this script no longer builds anything.

Running it is a no-op: it prints this note and exits 0. The old generator, and
the CV text it rendered, are still in git history before this commit if a
reference is ever needed - do not restore it to write into cv/.
"""

import sys


def main():
    print(
        "build-cv.py is retired: the CVs in cv/ are maintained by hand by the user "
        "and must not be regenerated. Nothing to do."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
