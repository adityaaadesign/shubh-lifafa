/* Sample couples, standing in for the server. The real server sends the goal as a percentage only, never rupees.
   ?to=<code> picks a couple; anything unknown shows "we can't find this envelope". */
window.GUEST_SAMPLES = {
  "ananya-rohan": { names: ["Ananya", "Rohan"], date: "14 February 2027", place: "Jaipur", upi: "ananyarohan@okhdfc", thanks: "Thank you for blessing our first home.", goal: { title: "Our first home", at: 62, perPercent: 500 } },
  long: { names: ["Venkatanarasimharajuvaripeta Lakshmi", "Bartholomew Fitzgerald-Kowalczyk"], date: "14 February 2027", place: "Thiruvananthapuram, Kerala", upi: "venkatanarasimharajuvaripeta.lakshmi@okhdfcbank", thanks: "Thank you for travelling so far, for the laughter, the dancing and every single blessing. We will remember this day, and you in it, for the rest of our lives.", goal: { title: "A long journey through Ladakh, Spiti and Kashmir", at: 99, perPercent: 500 } },
  hindi: { names: ["अनन्या", "रोहन"], date: "14 फ़रवरी 2027", place: "जयपुर", upi: "ananyarohan@okhdfc", thanks: "आपके आशीर्वाद के लिए धन्यवाद।", goal: { title: "हमारा पहला घर", at: 0, perPercent: 5000 } },
  bare: { names: ["Jo", "Om"], upi: "jo@upi" }, // nothing optional filled in
  full: { names: ["Ananya", "Rohan"], date: "14 February 2027", place: "Jaipur", upi: "ananyarohan@okhdfc", goal: { title: "Our first home", at: 100, perPercent: 500 } },
  ended: { names: ["Ananya", "Rohan"], closed: true, upi: "ananyarohan@okhdfc" },
};
