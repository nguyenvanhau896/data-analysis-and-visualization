"""Execute notebooks in fresh kernels and save their outputs without nbconvert.

Run with a Python environment containing jupyter_client, ipykernel and the
notebooks' dependencies. Example: python scripts/execute_notebooks.py text optional
"""
import json
import os
from pathlib import Path
from queue import Empty
import sys
import time

from jupyter_client import KernelManager


ROOT = Path(__file__).resolve().parents[1]


def execute(name):
    path = ROOT / 'notebooks' / f'{name}.ipynb'
    notebook = json.loads(path.read_text(encoding='utf-8'))
    for cell in notebook['cells']:
        if cell['cell_type'] == 'code':
            cell['execution_count'] = None
            cell['outputs'] = []
    manager = KernelManager(kernel_name='python3')
    manager.kernel_spec.argv = [sys.executable, '-m', 'ipykernel_launcher', '-f', '{connection_file}']
    env = dict(os.environ, MPLBACKEND='module://matplotlib_inline.backend_inline')
    manager.start_kernel(cwd=str(ROOT), env=env)
    client = manager.client()
    client.start_channels()
    try:
        client.wait_for_ready(timeout=60)
        for index, cell in enumerate(notebook['cells']):
            if cell['cell_type'] != 'code':
                continue
            print(f'{name}: running cell {index}', flush=True)
            message_id = client.execute(''.join(cell['source']), stop_on_error=True)
            deadline = time.monotonic() + 900
            failed = False
            while True:
                if time.monotonic() > deadline:
                    raise TimeoutError(f'{name}: cell {index} exceeded 900 seconds')
                try:
                    message = client.get_iopub_msg(timeout=1)
                except Empty:
                    continue
                if message.get('parent_header', {}).get('msg_id') != message_id:
                    continue
                kind, content = message['msg_type'], message['content']
                if kind == 'status' and content['execution_state'] == 'idle':
                    break
                if kind == 'execute_input':
                    cell['execution_count'] = content['execution_count']
                elif kind in ('display_data', 'execute_result'):
                    output = {'output_type': kind, 'data': content['data'], 'metadata': content['metadata']}
                    if kind == 'execute_result':
                        output['execution_count'] = content['execution_count']
                    cell['outputs'].append(output)
                elif kind == 'stream':
                    cell['outputs'].append({'output_type': kind, 'name': content['name'], 'text': content['text']})
                elif kind == 'error':
                    cell['outputs'].append({'output_type': kind, **{k: content[k] for k in ('ename', 'evalue', 'traceback')}})
                    print(f'{name}: {content["ename"]}: {content["evalue"]}', flush=True)
                    failed = True
                elif kind == 'clear_output':
                    cell['outputs'] = []
            if failed:
                raise RuntimeError(f'{name}: execution failed in cell {index}')
        notebook['metadata']['language_info']['version'] = sys.version.split()[0]
        path.write_text(json.dumps(notebook, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print(f'{name}: PASS; saved executed outputs', flush=True)
    finally:
        client.stop_channels()
        manager.shutdown_kernel(now=True)


if __name__ == '__main__':
    for notebook_name in sys.argv[1:] or ['text', 'optional']:
        execute(notebook_name)
