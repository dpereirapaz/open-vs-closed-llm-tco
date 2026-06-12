import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// H.264 MP4 output. LinkedIn autoplays muted, so there is no audio track by default.
Config.setCodec("h264");
