const ImageKit = require("imagekit");

const imagekit = new ImageKit({
  publicKey: "public_X/TTwg4AiKT4AkBPoAK3O6Wksnw=",
  privateKey: "private_jB2kM14RiDVWETLB7PsS0AUoths=",
  urlEndpoint: "https://ik.imagekit.io/your_imagekit_id", // Replace with your ImageKit URL endpoint
});

module.exports = imagekit;
