$(function() {
    $('.icon-share').click(function() {
        $('.social-icons').toggle();
    });

    $('.search').click(function() {
        $( ".search-input" ).focus();
    });

    $(".search-input").on('keyup',function() {
        var q = $(this).val();
        $('#main').html('<div class="title"><h1>"'+q+'"</h1><hr class="short-line"></div><div class="list"><ul class="search-list"></ul></div>');
        if($(this).val().length > 3) {
            var targetUrl = '/aliartun/layout/arama.html?q=' + q;
            var targetTitle = 'Ali Artun - Arama - ' + q;
            window.history.pushState({url: targetUrl}, targetTitle, targetUrl);

            $.getJSON('files/search-result.json', function(data){
                $.each(data, function (key, val) {
                    $('.list > ul').append('<li><h2><a href="' + val.link + '">' + val.title + '</a></h2><span>'+val.text+'</span>');
                });
            });

        } else {
            $('.list').html('<p>Sonuç Bulunamadı.</p>');
        }
    });
})
