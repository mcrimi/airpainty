# Air paint

A quiet coloring book for kids that works with the hands in the air. Stand in front of a webcam and you become a drawing in the picture: a page of a coloring book with you in it. Pinch thumb and finger to paint yourself, and everything around you.

* 116 pictures, and you are inside every one of them.
* No sound, no accounts, no ads.
* The camera picture never leaves your device. Everything runs in the browser.
* A mouse, a pen or a finger on a touch screen works too.

## Try it

Open **<https://mcrimi.github.io/airpainty/>** in a recent Chrome on a computer with a webcam and press **Start**. Other browsers have not been tested yet. The first start loads about 30 MB for the hand, face and body tracking; a rainbow shows how far it is.

## Run it yourself

There is nothing to build. Serve the folder with any web server and open it, for example:

    python3 -m http.server 8000

The camera needs `https` or `localhost`.

## What is inside

Plain JavaScript. The hand, face and body tracking is [MediaPipe Tasks](https://github.com/google-ai-edge/mediapipe) (Apache 2.0), the 3D stage is [three.js](https://threejs.org) (MIT). Their licenses are in `vendor/`. All drawings, characters, masks and toys are original.
