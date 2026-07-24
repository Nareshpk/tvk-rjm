const pb = new PocketBase("http://127.0.0.1:8090");

pb.collection("news").subscribe("*", function (e) {
    console.log(e.action);
    console.log(e.record);
});