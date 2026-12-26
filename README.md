# mt

## Run it

You need Python 3. Check with `python3 --version`.

1. Get the code (skip this if you already have it):

   ```bash
   git clone https://github.com/ramramstudios/mt.git
   ```

2. Go into the folder and start the server:

   ```bash
   cd mt
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

3. Open <http://localhost:8000> in your browser.

Press `Ctrl+C` in the terminal to stop the server.

If you see `Address already in use`, use another port, such as `8001`, in both the command and the browser address.

After changing a file, refresh the page. There is no build step.
