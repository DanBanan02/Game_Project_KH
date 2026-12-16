/* Import Vite Configuration */
import { defineConfig } from "vite";


/* Import File Management */
import { cpSync } from "node:fs";

import { resolve } from "node:path";


/* Vite Configuration */
export default defineConfig({

    build: {

        /* Compiled Editor Files */
        assetsDir: "bundles",

        /* Application Entry Points */
        rolldownOptions: {

            input: [

                resolve("index.html"),

                resolve("Editor/Editor.html")

            ]

        }

    },


    /* Game File Management */
    plugins: [

        {

            name: "kh-game-files",

            apply: "build",


            /* Copy Game Files Into Production Build */
            writeBundle(options)
            {
                const Folders = [

                    "Levels",
                    "Controller",
                    "Data",
                    "Display",
                    "Assets"

                ];


                /* Preserve Game Directory Structure */
                for (const Folder of Folders)
                {
                    cpSync(

                        Folder,

                        resolve(options.dir, Folder),

                        {
                            recursive: true
                        }

                    );
                }
            }

        }

    ]

});