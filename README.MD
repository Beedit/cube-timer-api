# Cube Timer Backend

A backend API for a rubik's cube timer.
Meant for myself to be able to self host a timer that I can track info on and not need to worry about syncing across devices.

For use with [cube-timer](https://github.com/Beedit/cube-timer)

## Usage

The API is built with docker.

Here is an example compose file:
```yaml
services:
  api:
    image: ghcr.io/beedit/cube-timer-api:latest
    volumes:
      - cube-timer-data:/data/
    ports: 
      - 5000:5000
    restart: always

volumes:
   cube-timer-data:
```

Once it is running, simply connect using the client to the server's IP.