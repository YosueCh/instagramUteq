importScripts("/src/js/idb.js");
importScripts("/src/js/utility.js");

var SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzY3BvdXJiandwcnZ2dHJscW9nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3MDcyMzIsImV4cCI6MjEwODI4MzIzMn0.6hh5Nom86yg7ytf7iYeygiZjA0xlCHUTIUP9OfVuHKo";

var CACHE_STATIC_NAME = "static-v12";
var CACHE_DYNAMIC_NAME = "dynamic-v12";
var STATIC_FILES = [
  "/",
  "/index.html",
  "/manifest.json",
  "/offline.html",
  "/help/",
  "/help/index.html",
  "/src/css/help.css",
  "/src/js/app.js",
  "/src/js/feed.js",
  "/src/js/idb.js",
  "/src/js/utility.js",
  "/src/js/material.min.js",
  "/src/css/app.css",
  "/src/css/feed.css",
  "/src/images/main-image.jpeg",
  "https://fonts.googleapis.com/css?family=Roboto:400,700",
  "https://fonts.googleapis.com/icon?family=Material+Icons",
  "https://cdnjs.cloudflare.com/ajax/libs/material-design-lite/1.3.0/material.indigo-pink.min.css",
];

self.addEventListener("install", function (event) {
  self.skipWaiting();
  console.log("[Service Worker] Installing Service Worker ...", event);
  event.waitUntil(
    caches.open(CACHE_STATIC_NAME).then(function (cache) {
      console.log("[Service Worker] Precaching App Shell");
      return cache.addAll(STATIC_FILES);
    }),
  );
});

self.addEventListener("activate", function (event) {
  console.log("[Service Worker] Activating Service Worker ....", event);
  event.waitUntil(
    caches.keys().then(function (keyList) {
      return Promise.all(
        keyList.map(function (key) {
          if (key !== CACHE_STATIC_NAME && key !== CACHE_DYNAMIC_NAME) {
            console.log("[Service Worker] Removing old cache.", key);
            return caches.delete(key);
          }
        }),
      );
    }),
  );
  return self.clients.claim();
});

function isInArray(string, array) {
  var cachePath;
  if (string.indexOf(self.origin) === 0) {
    // request targets domain where we serve the page from (i.e. NOT a CDN)
    console.log("matched ", string);
    cachePath = string.substring(self.origin.length); // take the part of the URL AFTER the domain (e.g. after localhost:8080)
  } else {
    cachePath = string; // store the full request (for CDNs)
  }
  return array.indexOf(cachePath) > -1;
}

self.addEventListener("fetch", function (event) {
  var url =
    "https://xscpourbjwprvvtrlqog.supabase.co/rest/v1/posts?select=*&apikey=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzY3BvdXJiandwcnZ2dHJscW9nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3MDcyMzIsImV4cCI6MjEwODI4MzIzMn0.6hh5Nom86yg7ytf7iYeygiZjA0xlCHUTIUP9OfVuHKo";

  if (event.request.url.indexOf(url) > -1) {
    event.respondWith(
      fetch(event.request).then(function (res) {
        var clonedRes = res.clone();
        clearAllData("posts")
          .then(function () {
            return clonedRes.json();
          })
          .then(function (data) {
            for (var key in data) {
              writeData("posts", data[key]);
            }
          });
        return res;
      }).catch(function () {
        return Response.error();
      }),
    );
  } else if (isInArray(event.request.url, STATIC_FILES)) {
    event.respondWith(
      caches.match(event.request).then(function (response) {
        return (
          response ||
          fetch(event.request).catch(function () {
            return caches.match("/offline.html");
          })
        );
      }),
    );
  } else {
    event.respondWith(
      caches.match(event.request).then(function (response) {
        if (response) {
          return response;
        } else {
          return fetch(event.request)
            .then(function (res) {
              return caches.open(CACHE_DYNAMIC_NAME).then(function (cache) {
                cache.put(event.request.url, res.clone());
                return res;
              });
            })
            .catch(function (err) {
              return caches.open(CACHE_STATIC_NAME).then(function (cache) {
                if (event.request.headers.get("accept").includes("text/html")) {
                  return cache.match("/offline.html");
                }
                return Response.error();
              });
            });
        }
      }),
    );
  }
});

self.addEventListener("sync", function (event) {
  console.log("[Service Worker] Background syncing", event);
  if (event.tag === "sync-new-posts") {
    console.log("[Service Worker] Syncing new Posts");
    event.waitUntil(
      readAllData("sync-posts").then(function (data) {
        return Promise.all(
          data.map(function (dt) {
            return fetch("https://xscpourbjwprvvtrlqog.supabase.co/rest/v1/posts", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                apikey: SUPABASE_KEY,
                Authorization: "Bearer " + SUPABASE_KEY,
                Prefer: "return=minimal",
              },
              body: JSON.stringify({
                id: dt.id,
                title: dt.title,
                location: dt.location,
                image:
                  "https://xscpourbjwprvvtrlqog.supabase.co/storage/v1/object/public/images/sf-boat.jpg",
              }),
            }).then(function (res) {
              if (res.ok) {
                return deleteItemFromData("sync-posts", dt.id);
              }
              return res.text().then(function (t) {
                console.error("[SW] Sync failed", res.status, t);
                throw new Error("Sync failed " + res.status);
              });
            });
          }),
        );
      }),
    );
  }
});
