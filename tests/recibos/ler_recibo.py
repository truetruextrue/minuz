from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import json, sys

path, target, expected_zip, run, expected_receipt = sys.argv[1:]
archive = Path(path)
assert sha256(archive.read_bytes()).hexdigest() == expected_zip
with ZipFile(archive) as package:
    files = package.infolist()
    assert len(files) == 1 and files[0].filename == 'metalux-receipt.json' and files[0].file_size < 10000
    data = package.read(files[0])
obj = json.loads(data)
assert obj['workflow']['run_id'] == run and obj['sha256'] == expected_receipt
with Path(target).open('xb') as f:
    f.write(data)
print(obj['workflow']['run_id'], obj['sha256'], len(data))
