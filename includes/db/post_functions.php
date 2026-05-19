<?php
function slugify($text) {
    $text = preg_replace('/[^a-z0-9\-ก-๙]/u', '-', mb_strtolower(trim($text)));
    $text = preg_replace('/-+/', '-', $text);
    return trim($text, '-');
}
function _e($string) {
	return htmlentities(strip_tags($string), ENT_QUOTES, 'UTF-8');
}
function code($no_of_char){
		$code='';
		$possible_char="0123456789";
		while($no_of_char>0)
			{
				$code.=substr($possible_char, rand(0, strlen($possible_char)-1), 1);
				$no_of_char--;
			}
		return $code;
}
function get_official_post($pdo){
	$limit = "4";
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and post_type = '1' order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and post_type = '1' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 border-dark mb-3 "><h2 class="text-dark"><i class="fa fa-check-circle text-success"></i> Official Posts
				<a class="btn btn-success btn-sm float-right" href="'.BASE_URL.'official"> Browse All</a>
				</h2>
                </div>
				<hr>
				';
	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
		$postTitle = get_post_title($pdo,$postId) ;
		$postDate = get_post_date($pdo,$postId) ;
        $postImage = '<a href="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
		$trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-check-circle newFontTag"></i>  Official</span>' ;
		$output .= '<div class="col-lg-3  shadow mt-2">
					<div class="card w-100 rounded post-shadow bg-light text-dark">
					'.$trendingBadge.'
					  <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
					  <div class="card-body text-center">
						'.$postImage.'
					  </div>
					  <div class="card-footer">
					  <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
					  <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
					  </div>
					</div>
		            </div>
		';
		
	}
	
    }
    
	return ($output);
}

function get_featured_post($pdo){
    $limit = "4" ;
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1' and post_featured= '1' and post_type = '0' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    $total = $statement->rowCount();
    if($total > 0) {
    $output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 border-dark mb-3 mt-3"><h2 class="text-dark"><i class="fa fa-diamond text-warning"></i> Featured Posts
				<a class="btn btn-success btn-sm float-right" href="'.BASE_URL.'featured"> Browse All</a>
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            $postImage = '<a href="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
            $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-diamond newFontTag"></i>  Featured</span>' ;
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';
        }
    }
	return ($output);
}

function get_official_post_default($pdo) {
    $limit = get_limit_default($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and post_type = '1'  and post_featured != '1' order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and post_type = '1'  and post_featured != '1' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 border-dark mb-3 mt-3"><h2 class="text-dark"><i class="fa fa-check-circle text-success"></i> Official Posts
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            $postImage = '<a href="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
            $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-check-circle newFontTag"></i>  Official</span>' ;
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';

        }
        if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_official_item" id="show_more_official_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_allofficial_item btn btn-dark btn-sm">Load More</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	
    }
    
	return ($output);
}

function get_official_post_onload($pdo) {

	$limit = get_limit_onload($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_type = '1' and post_status='1'  and post_featured != '1' and id < ".$_GET['id']." order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	$output = "";
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_type = '1' and post_status = '1' and post_featured != '1' and id <span ".$_GET['id']." order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    
	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            $postImage = '<a href="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
        $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-check-circle newFontTag"></i>  Official</span>' ;
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-white">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';
		
	}
    
	if(empty($postId)){
			$postId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_official_item" id="show_more_official_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_allofficial_item btn btn-dark btn-sm">Load More</button>
							</div>
							
					</div>
					</div>
					';
		} else {
			$output .='<div class="empty"></div>';
		}
	return ($output);

}

function get_featured_post_default($pdo) {
    $limit = get_limit_default($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and post_type = '0'  and post_featured = '1' order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and post_type = '0'  and post_featured = '1' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 border-dark mb-3 mt-3"><h2 class="text-dark"><i class="fa fa-diamond text-warning"></i> Featured Posts
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            $postImage = '<a href="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
            $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-diamond newFontTag"></i>  Featured</span>' ;
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';

        }
        if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_featured_item" id="show_more_featured_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_allfeatured_item btn btn-dark btn-sm">Load More</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	
    }
    
	return ($output);
}

//add
function get_travel_post($pdo){
    $limit = "4" ;
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1' and cat_id= '2' order by post_featured = '1' DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    $total = $statement->rowCount();
    if($total > 0) {
    $output .= '<div class="w-full mb-8 flex justify-between items-end">
				<h2 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">ที่เที่ยวอุตรดิตถ์</h2>
				<a class="shadcn-btn shadcn-btn-outline" href="'.BASE_URL.'travel">ดูทั้งหมด <i class="fa fa-angle-right ml-1"></i></a>
                </div>
				<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full mb-8">
				';
        {
            $postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
			$postSlug = $row['post_slug'] ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$postSlug.'" class="block overflow-hidden rounded-t-2xl"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="w-full h-48 object-cover transform hover:scale-110 transition duration-500" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'" width="400" height="225"></a>' ;
    
            $output .= '<div class="rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col overflow-hidden group">
                          '.$postImage.'
						  <div class="p-4 flex-grow flex flex-col justify-between">
                            <h6 class="font-bold text-gray-800 dark:text-slate-200 text-[1.1rem] leading-tight mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors"><a href="'.BASE_URL.'listing/'.$postSlug.'">'.$postTitle.'</a></h6>
                            <div class="flex justify-between items-center text-sm text-gray-500 dark:text-slate-400 mt-auto pt-3 border-t border-gray-50 dark:border-slate-800">
						      <span class="flex items-center gap-1 bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded-md text-xs font-medium"><i class="fa fa-map-marker text-red-500"></i> '.$postAmphoe.'</span>
                              <span class="flex items-center gap-1 text-xs font-medium"><i class="fa fa-eye text-primary"></i> '.$postView.'</span>
                            </div>
                          </div>
                        </div>
            ';
        }
        $output .= '</div>';
    }
	return ($output);
}

function get_travel_post_OLD($pdo){
    $limit = "4" ;
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1' and cat_id= '2' order by post_featured = '1' DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    $total = $statement->rowCount();
    if($total > 0) {
    $output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 mt-3"><h2 class="title-travel-page"><i class="fa fa-map text-warning"></i> ที่เที่ยวอุตรดิตถ์
				<a class="btn btn-total btn-sm float-right" href="'.BASE_URL.'travel"> ดูทั้งหมด</a>
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
			$postSlug = $row['post_slug'] ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$postSlug.'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
    
            $output .= '<div class="col-hotel shadow mt-2 pp-10">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        
                          <div class="card-body-travel text-center">
                            '.$postImage.'
                          </div>
						  <div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$postSlug.'">'.$postTitle.'</a></h6></div>
                          <div class="card-footer-travel">
						  <small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
                          <span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
                          </div>
                        </div>
                        </div>
            ';
        }
    }
	return ($output);
}

//add
function get_travel_post_default($pdo) {
    $limit = get_limit_default($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '2' and post_featured = '0' order by id desc " ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '2' and post_featured = '0' order by rand(),id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 mb-3 mt-3"><h2 class="text-dark"><i class="fa fa-map text-warning"></i> ที่เที่ยวอุตรดิตถ์
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
            $output .= '<div class="col-hotel shadow mt-2 pp-10">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-body-travel text-center">
                            '.$postImage.'
                          </div>
						  <div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
                          <div class="card-footer-travel">
						  <small class="text-muted "><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
                          <span style="float:right;"><small class="text-muted "><i class="fa fa-eye"></i> '.$postView.'</small></span>
                          </div>
                        </div>
                        </div>
            ';

        }
        if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_featured_item" id="show_more_featured_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_alltravel_item btn btn-dark btn-sm">ดูเพิ่มเติม</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	
    }
    
	return ($output);
}

function get_travel_post_page_pin($pdo) {
    $limit = "4";
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '2' and post_featured = '1' order by id desc " ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '2' and post_featured = '1' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
        $output .= '<div class="mb-8 flex items-center justify-between">';
        $output .= '<h2 class="text-3xl font-extrabold text-foreground tracking-tight">สถานที่แนะนำ</h2>';
        $output .= '</div>';
        $output .= '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">';
        
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            
            $postImage = '<div class="aspect-w-4 aspect-h-3 overflow-hidden rounded-t-xl bg-gray-100">';
            $postImage .= '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="w-full h-full object-cover transition-transform duration-300 hover:scale-110" alt="'.htmlspecialchars($postTitle).'" onerror="this.src=\''.BASE_URL.'img/no-image.jpg\';"></a>';
            $postImage .= '</div>';
            
            $trendingBadge = '<div class="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md backdrop-blur-md flex items-center gap-1 z-10"><i class="fa fa-diamond"></i> แนะนำ</div>' ; 
            
			$output .= '<div class="rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-300 relative group flex flex-col h-full overflow-hidden">';
            $output .= $trendingBadge;
            $output .= $postImage;
            
            $output .= '<div class="p-5 flex flex-col flex-grow">';
            $output .= '<h3 class="text-lg font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-primary transition-colors"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h3>';
            
            $output .= '<div class="mt-auto pt-4 flex items-center justify-between text-sm text-gray-500 border-t border-gray-50">';
            $output .= '<span class="flex items-center gap-1.5"><i class="fa fa-map-marker text-accent"></i> '.$postAmphoe.'</span>';
            $output .= '<span class="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-md"><i class="fa fa-eye text-primary/70"></i> '.$postView.'</span>';
            $output .= '</div>';
            $output .= '</div>';
            $output .= '</div>';
        }
        $output .= '</div>';
    }
    
	return ($output);
}

function get_travel_post_page($pdo) {
    $limit = (int)get_limit_default($pdo);
    if ($limit <= 0) $limit = 4; // fallback
    
    $page = isset($_GET['page']) && is_numeric($_GET['page']) ? (int)$_GET['page'] : 1;
    if ($page < 1) $page = 1;
    
    $offset = ($page - 1) * $limit;

	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '2' and post_featured = '0' order by id desc " ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
    $totalRows = 0;
	foreach($items as $row) {
		$totalRows = (int)_e($row['number_rows']);
	}
    
    $totalPages = ceil($totalRows / $limit);

	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '2' and post_featured = '0' order by id DESC LIMIT ".(int)$limit." OFFSET ".(int)$offset;
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            
            $postImage = '<div class="aspect-w-4 aspect-h-3 overflow-hidden rounded-t-xl bg-gray-100">';
            $postImage .= '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="w-full h-full object-cover transition-transform duration-300 hover:scale-110" alt="'.htmlspecialchars($postTitle).'" onerror="this.src=\''.BASE_URL.'img/no-image.jpg\';"></a>';
            $postImage .= '</div>';
            
			$output .= '<div class="rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-300 relative group flex flex-col h-full overflow-hidden">';
            $output .= $postImage;
            
            $output .= '<div class="p-5 flex flex-col flex-grow">';
            $output .= '<h3 class="text-lg font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-primary transition-colors"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h3>';
            
            $output .= '<div class="mt-auto pt-4 flex items-center justify-between text-sm text-gray-500 border-t border-gray-50">';
            $output .= '<span class="flex items-center gap-1.5"><i class="fa fa-map-marker text-accent"></i> '.$postAmphoe.'</span>';
            $output .= '<span class="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-md"><i class="fa fa-eye text-primary/70"></i> '.$postView.'</span>';
            $output .= '</div>';
            $output .= '</div>';
            $output .= '</div>';
        }
        
        // Generate Pagination UI
        if($totalPages > 1) {
            $output .= '<div class="col-span-full mt-14 flex justify-center w-full">';
            $output .= '<nav aria-label="Page navigation" class="bg-white rounded-full shadow-md px-3 py-2 inline-flex items-center gap-2 border border-gray-100">';
            
            // Prev Button
            if($page > 1) {
                $prev = $page - 1;
                $output .= '<a href="'.BASE_URL.'travel?page='.$prev.'" class="w-10 h-10 flex items-center justify-center rounded-full text-gray-500 hover:bg-slate-100 hover:text-primary transition-all font-medium"><i class="fa fa-chevron-left"></i></a>';
            } else {
                $output .= '<span class="w-10 h-10 flex items-center justify-center rounded-full text-gray-300 cursor-not-allowed"><i class="fa fa-chevron-left"></i></span>';
            }
            
            // Page Numbers
            $startPage = max(1, $page - 2);
            $endPage = min($totalPages, $page + 2);
            
            if ($startPage > 1) {
                $output .= '<a href="'.BASE_URL.'travel?page=1" class="w-10 h-10 flex items-center justify-center rounded-full text-gray-600 hover:bg-slate-100 hover:text-primary transition-colors font-semibold">1</a>';
                if ($startPage > 2) {
                    $output .= '<span class="px-1 text-gray-400">...</span>';
                }
            }
            
            for($i = $startPage; $i <= $endPage; $i++) {
                if($i == $page) {
                    $output .= '<span class="w-10 h-10 flex items-center justify-center rounded-full bg-primary text-white font-bold shadow-md transform scale-110">'.$i.'</span>';
                } else {
                    $output .= '<a href="'.BASE_URL.'travel?page='.$i.'" class="w-10 h-10 flex items-center justify-center rounded-full text-gray-600 hover:bg-slate-100 hover:text-primary transition-colors font-semibold">'.$i.'</a>';
                }
            }
            
            if ($endPage < $totalPages) {
                if ($endPage < $totalPages - 1) {
                    $output .= '<span class="px-1 text-gray-400">...</span>';
                }
                $output .= '<a href="'.BASE_URL.'travel?page='.$totalPages.'" class="w-10 h-10 flex items-center justify-center rounded-full text-gray-600 hover:bg-slate-100 hover:text-primary transition-colors font-semibold">'.$totalPages.'</a>';
            }
            
            // Next Button
            if($page < $totalPages) {
                $next = $page + 1;
                $output .= '<a href="'.BASE_URL.'travel?page='.$next.'" class="w-10 h-10 flex items-center justify-center rounded-full text-gray-500 hover:bg-slate-100 hover:text-primary transition-all font-medium"><i class="fa fa-chevron-right"></i></a>';
            } else {
                $output .= '<span class="w-10 h-10 flex items-center justify-center rounded-full text-gray-300 cursor-not-allowed"><i class="fa fa-chevron-right"></i></span>';
            }
            
            $output .= '</nav></div>';
        }
	
    }
    
	return ($output);
}

//add
function get_blogs_page ($pdo) {
    $limit = "12";
	$sql = "SELECT count(*) as number_rows FROM uttguide_blogs WHERE blog_status = '1' order by blog_id desc" ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	$totalRows = 0;
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_blogs WHERE blog_status = '1' order by blog_id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
		$output .= '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 blog-posts-container">';
        foreach($result as $row)
        {
			$blogId = strip_tags($row['blog_id']);
			$blogCatId = strip_tags($row['blog_catID']);
            $blogTitle = get_blog_title($pdo,$blogId) ;
			$blogParagraph = get_blog_paragraph($pdo,$blogId) ;
            $blogDatetime = get_blog_datetime_thai($pdo,$blogId) ;
			$blogView = get_blog_view($pdo,$blogId) ;
            $blogCover = '<a href="'.BASE_URL.'blog/'.$blogId.'" class="blog-cover-link block aspect-video overflow-hidden rounded-t-xl"><img src="'.BASE_URL.'blogImage/'._e($row['blog_cover']).'" class="w-full h-full object-cover transform hover:scale-110 transition duration-500" loading="lazy" decoding="async" alt="'.htmlspecialchars($blogTitle).'" width="400" height="225"></a>' ;
			$featured = _e($row['blog_featured']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-lg flex items-center gap-1 z-10"><i class="fa fa-star"></i> แนะนำ</span>' ; 
            }

            $output .= '
				<div class="blog-item-card group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col relative overflow-hidden">
					'.$trendingBadge.'
                    '.$blogCover.'
					<div class="p-5 flex-grow flex flex-col">
						<h3 class="font-bold text-slate-800 dark:text-slate-200 text-lg leading-snug mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
                            <a href="'.BASE_URL.'blog/'.$blogId.'">'.$blogTitle.'</a>
                        </h3>
						<div class="text-slate-500 dark:text-slate-400 text-sm line-clamp-3 mb-4 leading-relaxed">'.$blogParagraph.'</div>
                        <div class="mt-auto pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-medium">
						    <span class="flex items-center gap-1.5"><i class="fa fa-calendar-o"></i> '.$blogDatetime.'</span>
						    <span class="flex items-center gap-1.5"><i class="fa fa-eye"></i> '.number_format($blogView).' views</span>
					    </div>
					</div>
				</div>
            ';

        }
        $output .= '</div>';
        if($totalRows > $limit){
		$output .= '<div class="flex justify-center w-full mb-12">
						<div id="loader-icon" class="hidden"><img src="'.ADMIN_URL.'images/loader.gif" class="h-8" /></div>
						<button id="'.$blogId.'" class="show_more_allblog_item shadcn-btn shadcn-btn-outline w-full max-w-xs gap-2">
                            ดูบทความทั้งหมด <i class="fa fa-chevron-down text-[10px]"></i>
                        </button>
					</div>
					';
		}
    }
	return ($output);
}

//add
function get_blogs_category($pdo) {
	$query = "SELECT * from uttguide_blogcategory where blogcategory_status = '1' order by blogcategory_order asc, blogcategory_id asc";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '<div class="flex flex-wrap gap-2">';
	foreach($result as $row)
	{
			$blogCatId = _e($row['blogCategory_id']) ;
			$blogCatSlug = ($row['blogCategory_slug']) ;
			$blogCatName = ($row['blogCategory_name']) ;

			$blogPostCount = count_posts_in_blog_category($pdo, $blogCatId);
			$output.='<a href="'.BASE_URL.'category/'.$blogCatSlug.'" class="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm">
                        <span>'.$blogCatName.'</span>
                        <span class="bg-slate-100 dark:bg-slate-800 text-xs px-2 py-0.5 rounded-full text-slate-400">'.$blogPostCount.'</span>
                      </a>';
	}
	$output .= '</div>';
	return ($output);
}


//Hotel
function get_hotel_post($pdo){
    $limit = "4" ;
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1' and cat_id= '1' order by post_featured = '1' DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    $total = $statement->rowCount();
    if($total > 0) {
    $output .= '<div class="w-full mb-8 flex justify-between items-end">
				<h2 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">ที่พัก โรงแรม รีสอร์ท อุตรดิตถ์</h2>
				<a class="shadcn-btn shadcn-btn-outline" href="'.BASE_URL.'hotel">ดูทั้งหมด <i class="fa fa-angle-right ml-1"></i></a>
                </div>
				<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full mb-8">
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
			$postSlug = $row['post_slug'] ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$postSlug.'" class="block overflow-hidden rounded-t-2xl"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="w-full h-48 object-cover transform hover:scale-110 transition duration-500" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'" width="400" height="225"></a>' ;
    
            $output .= '<div class="rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col overflow-hidden group">
                          '.$postImage.'
						  <div class="p-4 flex-grow flex flex-col justify-between">
                            <h6 class="font-bold text-gray-800 dark:text-slate-200 text-[1.1rem] leading-tight mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors"><a href="'.BASE_URL.'listing/'.$postSlug.'">'.$postTitle.'</a></h6>
                            <div class="flex justify-between items-center text-sm text-gray-500 dark:text-slate-400 mt-auto pt-3 border-t border-gray-50 dark:border-slate-800">
						      <span class="flex items-center gap-1 bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded-md text-xs font-medium"><i class="fa fa-map-marker text-red-500"></i> '.$postAmphoe.'</span>
                              <span class="flex items-center gap-1 text-xs font-medium"><i class="fa fa-eye text-primary"></i> '.$postView.'</span>
                            </div>
                          </div>
                        </div>
            ';
        }
        $output .= '</div>';
    }
	return ($output);
}


function get_hotel_post_page_pin($pdo) {
    $limit = "4";
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '1' and post_featured = '1' order by id desc " ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '1' and post_featured = '1' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 mb-3 mt-3"><h2 class="title-travel-page"><i class="fa fa-bed text-warning"></i> ที่พัก โรงแรม รีสอร์ท อุตรดิตถ์
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
            $output .= '<div class="col-hotel shadow mt-2 pp-10">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-body-travel text-center">
                            '.$postImage.'
                          </div>
						  <div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
                          <div class="card-footer-travel">
						  <small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
                          <span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
                          </div>
                        </div>
                        </div>
            ';

        }
	
    }
    
	return ($output);
}

function get_hotel_post_page($pdo) {
    $limit = get_limit_default($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '1' and post_featured = '0' order by id desc " ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '1' and post_featured = '0' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
			$output .= '<div class="col-hotel shadow pp-10">
						<div class="card w-100 rounded post-shadow bg-light text-dark">
						'.$trendingBadge.'
						<div class="card-body-travel text-center">
							'.$postImage.'
						</div>
						<div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
						<div class="card-footer-travel">
						<small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
						<span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
						</div>
						</div>
						</div>
            ';

        }
        if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_featured_item" id="show_more_featured_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_alltravel_item btn btn-dark btn-sm text-more"><i class="fa fa-chevron-circle-down" aria-hidden="true"></i> ดูเพิ่มเติม</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	
    }
    
	return ($output);
}

//Food
function get_food_post($pdo){
    $limit = "4" ;
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1' and cat_id= '3' order by post_featured = '1' DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    $total = $statement->rowCount();
    if($total > 0) {
    $output .= '<div class="w-full mb-8 flex justify-between items-end">
				<h2 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">ที่กิน ร้านอาหาร อุตรดิตถ์</h2>
				<a class="shadcn-btn shadcn-btn-outline" href="'.BASE_URL.'food">ดูทั้งหมด <i class="fa fa-angle-right ml-1"></i></a>
                </div>
				<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full mb-8">
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
			$postSlug = $row['post_slug'] ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$postSlug.'" class="block overflow-hidden rounded-t-2xl"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="w-full h-48 object-cover transform hover:scale-110 transition duration-500" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'" width="400" height="225"></a>' ;
    
            $output .= '<div class="rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col overflow-hidden group">
                          '.$postImage.'
						  <div class="p-4 flex-grow flex flex-col justify-between">
                            <h6 class="font-bold text-gray-800 dark:text-slate-200 text-[1.1rem] leading-tight mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors"><a href="'.BASE_URL.'listing/'.$postSlug.'">'.$postTitle.'</a></h6>
                            <div class="flex justify-between items-center text-sm text-gray-500 dark:text-slate-400 mt-auto pt-3 border-t border-gray-50 dark:border-slate-800">
						      <span class="flex items-center gap-1 bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded-md text-xs font-medium"><i class="fa fa-map-marker text-red-500"></i> '.$postAmphoe.'</span>
                              <span class="flex items-center gap-1 text-xs font-medium"><i class="fa fa-eye text-primary"></i> '.$postView.'</span>
                            </div>
                          </div>
                        </div>
            ';
        }
        $output .= '</div>';
    }
	return ($output);
}

function get_food_post_page_pin($pdo) {
    $limit = "4";
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '3' and post_featured = '1' order by id desc " ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '3' and post_featured = '1' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 mb-3 mt-3"><h2 class="title-travel-page"><i class="fa fa-bed text-warning"></i> ที่กิน ร้านอาหาร อุตรดิตถ์
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
            $output .= '<div class="col-hotel shadow pp-10">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-body-travel text-center">
                            '.$postImage.'
                          </div>
						  <div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
                          <div class="card-footer-travel">
						  <small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
                          <span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
                          </div>
                        </div>
                        </div>
            ';

        }
	
    }
    
	return ($output);
}

function get_food_post_page($pdo) {
    $limit = get_limit_default($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '3' and post_featured = '0' order by id desc " ; 
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '3' and post_featured = '0' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
			$output .= '<div class="col-hotel shadow pp-10">
						<div class="card w-100 rounded post-shadow bg-light text-dark">
						'.$trendingBadge.'
						<div class="card-body-travel text-center">
							'.$postImage.'
						</div>
						<div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
						<div class="card-footer-travel">
						<small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
						<span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
						</div>
						</div>
						</div>
            ';

        }
        if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_featured_item" id="show_more_featured_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_alltravel_item btn btn-dark btn-sm text-more"><i class="fa fa-chevron-circle-down" aria-hidden="true"></i> ดูเพิ่มเติม</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	
    }
    
	return ($output);
}


function get_tag_post($pdo) {
    $postID = '2';
	$query = "SELECT * 
	FROM uttguide_listings 
	LEFT JOIN uttguide_amphoe ON uttguide_listings.amphoe_id=uttguide_amphoe.amphor_id 
	INNER JOIN uttguide_amphoe 
	WHERE uttguide_listings.id = ".$postID." ";

	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	
        foreach($result as $row)
        {
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
			$output .= '<div class="col-hotel shadow pp-10">
						<div class="card w-100 rounded post-shadow bg-light text-dark">
						'.$trendingBadge.'
						<div class="card-body-travel text-center">
							'.$postImage.'
						</div>
						<div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
						<div class="card-footer-travel">
						<small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
						<span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
						</div>
						</div>
						</div>
            ';

        }
	
    }
    
	return ($output);
}

function get_featured_post_onload($pdo) {

	$limit = get_limit_onload($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_type = '0' and post_status='1'  and post_featured = '1' and id < ".$_GET['id']." order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	$output = "";
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_type = '0' and post_status = '1' and post_featured = '1' and id < ".$_GET['id']." order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    
	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
        $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-diamond newFontTag"></i>  Featured</span>' ;
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';
		
	}
    
	if(empty($postId)){
			$postId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_featured_item" id="show_more_featured_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_allfeatured_item btn btn-dark btn-sm">Load More</button>
							</div>
							
					</div>
					</div>
					';
		} else {
			$output .='<div class="empty"></div>';
		}
	return ($output);

}

//add
function get_travel_post_onload($pdo) {
	$limit = get_limit_onload($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status='1'  and post_featured = '0' and cat_id = '2' and id < ".$_GET['id']." order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	$output = "";
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1' and cat_id = '2' and post_featured = '0' and id < ".$_GET['id']." order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    
	foreach($result as $row)
	{
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
			$output .= '<div class="col-hotel shadow pp-10">
						<div class="card w-100 rounded post-shadow bg-light text-dark">
						'.$trendingBadge.'
						<div class="card-body-travel text-center">
							'.$postImage.'
						</div>
						<div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
						<div class="card-footer-travel">
						<small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
						<span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
						</div>
						</div>
						</div>
            ';
		
	}
    
	if(empty($postId)){
			$postId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_featured_item" id="show_more_featured_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_allfeatured_item btn btn-dark btn-sm">Load More</button>
							</div>
							
					</div>
					</div>
					';
		} else {
			$output .='<div class="empty"></div>';
		}
	return ($output);

}

function get_blog_post_onload($pdo) {
	$limit = get_limit_onload($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_blogs WHERE blog_status='1' and blog_id < ".$_POST['blog_id']." order by blog_id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	$output = "";
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_blogs WHERE blog_status = '1' and blog_id < ".$_POST['blog_id']." order by blog_id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    
	foreach($result as $row)
	{
		$blogId = strip_tags($row['blog_id']);
		$blogCatId = strip_tags($row['blog_catID']);
		$blogTitle = get_blog_title($pdo,$blogId) ;
		$blogParagraph = get_blog_paragraph($pdo,$blogId) ;
		$blogDatetime = get_blog_datetime_thai($pdo,$blogId) ;
		$blogView = get_blog_view($pdo,$blogId) ;
		$blogCover = '<a href="'.BASE_URL.'blog/'.$blogId.'" class="blog-cover-link block aspect-video overflow-hidden rounded-t-xl"><img src="'.BASE_URL.'blogImage/'._e($row['blog_cover']).'" class="w-full h-full object-cover transform hover:scale-110 transition duration-500" ></a>' ;
		$featured = _e($row['blog_featured']) ;
		$trendingBadge = "";
		if($featured == '1'){
		   $trendingBadge = '<span class="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-lg flex items-center gap-1 z-10"><i class="fa fa-star"></i> แนะนำ</span>' ; 
		}

		$output .= '
			<div class="blog-item-card group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col relative overflow-hidden">
				'.$trendingBadge.'
                '.$blogCover.'
				<div class="p-5 flex-grow flex flex-col">
					<h3 class="font-bold text-slate-800 text-lg leading-snug mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                        <a href="'.BASE_URL.'blog/'.$blogId.'">'.$blogTitle.'</a>
                    </h3>
					<div class="text-slate-500 text-sm line-clamp-3 mb-4 leading-relaxed">'.$blogParagraph.'</div>
                    <div class="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 font-medium">
						<span class="flex items-center gap-1.5"><i class="fa fa-calendar-o"></i> '.$blogDatetime.'</span>
						<span class="flex items-center gap-1.5"><i class="fa fa-eye"></i> '.number_format($blogView).' views</span>
					</div>
				</div>
			</div>
		';
	}
    
	if(empty($blogId)){
			$blogId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="flex justify-center w-full mt-8 mb-12 col-span-full ap'.$blogId.'">
						<div id="show_more_blog_item'.$blogId.'" class="w-full max-w-xs">
							<button id="'.$blogId.'" blog_id="'.$blogId.'" class="show_more_allblog_item shadcn-btn shadcn-btn-outline w-full gap-2">
                                ดูบทความเพิ่มเติม <i class="fa fa-chevron-down text-[10px]"></i>
                            </button>
						</div>
					</div>
					';
		}
	return ($output);
}

function get_user_post_default($pdo){
	$limit = get_limit_default($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and post_type = '0'  and post_featured != '1' order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and post_type = '0'  and post_featured != '1' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 border-dark mb-3 mt-3"><h2 class="text-dark"><i class="fa fa-user-secret text-warning"></i> Anonymous Posts
				
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
            $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-star newFontTag"></i>  New</span>' ;
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';

        }
        if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_new_item" id="show_more_new_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_newest_item btn btn-dark btn-sm">Load More</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	
    }
    
	return ($output);
}

function get_other_post_onload($pdo) {

	$limit = get_limit_onload($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_type = '0' and post_status='1'  and post_featured != '1' and id < ".$_GET['id']." order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	$output = "";
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_type = '0' and post_status = '1' and post_featured != '1' and id < ".$_GET['id']." order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    
	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-white">
                        
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';
		
	}
    
	if(empty($postId)){
			$postId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_new_item" id="show_more_new_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_newest_item btn btn-dark btn-sm">Load More</button>
							</div>
							
					</div>
					</div>
					';
		} else {
			$output .='<div class="empty"></div>';
		}
	return ($output);

}

function get_category_post_default($pdo,$catId) {
    $limit = '8';
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and cat_id = '".$catId."' order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	$totalRows = 0;
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and cat_id = '".$catId."' order by post_featured = '1' DESC, id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();

	if($total > 0) {
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId);
            $postDate = get_post_date($pdo,$postId);
			$postView = get_post_view($pdo,$postId);
			$postAmphoe = get_post_amphoe($pdo,$amphoeId);
			$postSlug = $row['post_slug'];
			$imagePath = BASE_URL.'postImage/'._e($row['post_image']);
            
            $featured = _e($row['post_featured']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<div class="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-lg flex items-center gap-1 z-10"><i class="fa fa-star"></i> แนะนำ</div>' ; 
            }

            $output .= '<div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-card-foreground shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group">
                            <div class="relative overflow-hidden aspect-video">
                                '.$trendingBadge.'
                                <a href="'.BASE_URL.'listing/'.$postSlug.'" class="block w-full h-full">
                                    <img src="'.$imagePath.'" alt="'.htmlspecialchars($postTitle).'" class="w-full h-full object-cover transform hover:scale-110 transition duration-500" onerror="this.src=\''.BASE_URL.'img/no-image.jpg\'" loading="lazy" decoding="async" />
                                </a>
                            </div>
                            <div class="p-4 flex-grow flex flex-col justify-between">
                                <h3 class="font-bold text-slate-800 dark:text-slate-200 text-[1rem] leading-tight mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
                                    <a href="'.BASE_URL.'listing/'.$postSlug.'">'.$postTitle.'</a>
                                </h3>
                                <div class="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-auto pt-3 border-t border-slate-50 dark:border-slate-800">
                                    <span class="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-md font-medium text-[10px]">
                                        <i class="fa fa-map-marker text-red-500"></i> '.$postAmphoe.'
                                    </span>
                                    <span class="flex items-center gap-1 font-medium">
                                        <i class="fa fa-eye text-primary"></i> '.number_format($postView).'
                                    </span>
                                </div>
                            </div>
                        </div>';
        }

        if($totalRows > $limit){
            $output .= '<div class="col-span-full flex justify-center mt-8 pb-8 ap'.$postId.'">
                        <div class="show_more_category_item w-full flex justify-center" id="show_more_category_item'.$postId.'">
                                <div class="text-center p-2">
                                <div id="loader-icon" style="display:none;"><img src="'.ADMIN_URL.'images/loader.gif" class="h-8 w-8 mx-auto" /></div>
                                <button id="'.$postId.'" class="shadcn-btn shadcn-btn-outline show_more_newest_category ann'.$catId.'" >โหลดเพิ่มเติม</button>
                                </div>
                        </div>
                        </div>
                        ';
        }
    } else {
        $output .= '<div class="col-span-full flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                        <div class="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                            <i class="fa fa-bookmark text-slate-300 dark:text-slate-700 text-4xl"></i>
                        </div>
                        <h3 class="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2">ไม่มีข้อมูลในหมวดหมู่นี้</h3>
                        <p class="text-slate-500 dark:text-slate-400 max-w-sm">ขออภัยด้วยครับ ยังไม่มีบทความหรือสถานที่ในหมวดหมู่นี้ ลองเลือกดูหมวดหมู่อื่นดูนะครับ</p>
                    </div>';
    }
	return ($output);
}

//add
function get_amphoe_post_default($pdo,$amphoeId) {
    $limit = get_limit_default($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE post_status = '1' and amphoe_id = '".$amphoeId."' order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1'  and amphoe_id = '".$amphoeId."' order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();
    $amphoeName = find_amphoe_name($pdo,$amphoeId) ; 
	if($total > 0) {
	$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 border-dark mb-3 mt-3"><h2 class="text-dark"><i class="fa fa-bookmark text-warning"></i> '.$amphoeName.'
				
				</h2>
                </div>
				<hr>
				';
        foreach($result as $row)
        {
            $postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
            $featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-diamond newFontTag"></i>  Featured</span>' ; 
            }
            if($official == '1'){
                $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-check-circle newFontTag"></i>  Official</span>' ; 
            }
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';

        }
        if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_category_item" id="show_more_category_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_allcategory_item btn btn-dark btn-sm ann'.$catId.'">Load More</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	
    }
    
	return ($output);
}

function get_category_post_onload($pdo,$catId) {

	$limit = get_limit_onload($pdo);
	$sql = "SELECT count(*) as number_rows FROM uttguide_listings WHERE cat_id = '".$catId."'  and post_status='1'  and id < ".$_GET['id']." order by id desc " ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	$output = "";
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM uttguide_listings WHERE cat_id = '".$catId."'  and post_status = '1'  and id < ".$_GET['id']." order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
    
	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
            
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'" class="spotlight" data-title="'.$postTitle.'" ><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
            $featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-diamond newFontTag"></i>  Featured</span>' ; 
            }
            if($official == '1'){
                $trendingBadge = '<span class="notify-badge bg-warning text-dark newFontTag"><i class="fa fa-check-circle newFontTag"></i>  Official</span>' ; 
            }
            $output .= '<div class="col-lg-3  shadow mt-2">
                        <div class="card w-100 rounded post-shadow bg-light text-white">
                        '.$trendingBadge.'
                          <div class="card-header bg-light text-dark"><h6 class="card-title">'.$postTitle.'</h6></div>
                          <div class="card-body text-center">
                            '.$postImage.'
                          </div>
                          <div class="card-footer">
                          <i class="fa fa-thumbs-o-up myFa userLike pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span> &ensp; <i class="fa fa-heart-o myFa userLove pointerCursor" id="'.$postId.'" data-status = '.$_SERVER['REMOTE_ADDR'].'></i> <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span> &ensp; <a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><i class="fa fa-external-link-square myFa text-white"></i></a> &ensp; <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="text-white"><i class="fa fa-facebook-square myFa"></i></a> &ensp; <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="text-white"><i class="fa fa-twitter-square myFa"></i></a> &ensp; <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" class="text-white"><i class="fa fa-whatsapp myFa"></i></a> &ensp;
                          <span style="float:right;"><small class="text-muted ">'.$postDate.'</small></span>
                          </div>
                        </div>
                        </div>
            ';
		
	}
    
	if(empty($postId)){
			$postId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="hiddenItem col-lg-12 justify-content-center ap'.$postId.'">
					<div class="show_more_category_item" id="show_more_category_item'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_allcategory_item btn btn-dark btn-sm ann'.$catId.'">Load More</button>
							</div>
							
					</div>
					</div>
					';
		} else {
			$output .='<div class="empty"></div>';
		}
	return ($output);

}

function get_searched_post($pdo,$search){	
	$limit = get_limit_default($pdo);
	$newstring = implode(", ", preg_split("/[\s]+/", $search));
	$sql = "SELECT count(*) as number_rows FROM `uttguide_listings` WHERE post_status ='1' and (post_title LIKE '%$search%' OR post_description LIKE '%$newstring%' OR post_tel LIKE '%$newstring%')" ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	$totalRows = 0;
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM `uttguide_listings` WHERE post_status ='1' and (post_title LIKE '%$search%' OR post_description LIKE '%$newstring%' OR post_tel LIKE '%$newstring%') order by post_featured ='1' DESC, id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$total = $statement->rowCount();
	$output = '';
	
	if($total > 0) {
		$output .= '<div class="col-span-full flex justify-between items-center mb-8">
						<div class="flex items-center gap-3">
							<div class="h-8 w-1 bg-primary rounded-full"></div>
							<h2 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
								พบทั้งหมด <span class="text-primary mx-1">'.number_format($totalRows).'</span> รายการ
							</h2>
						</div>
					</div>';
		foreach($result as $row)
		{
			$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
			$postTitle = get_post_title($pdo,$postId);
			$postDate = get_post_date($pdo,$postId);
			$postView = get_post_view($pdo,$postId);
			$postAmphoe = get_post_amphoe($pdo,$amphoeId);
			$postSlug = $row['post_slug'];
			$imagePath = BASE_URL.'postImage/'._e($row['post_image']);
			
			$featured = _e($row['post_featured']);
			$trendingBadge = "";
			if($featured == '1'){
				$trendingBadge = '<div class="absolute top-3 left-3 bg-amber-400 text-amber-950 text-[10px] font-bold px-2 py-1 rounded-md shadow-lg flex items-center gap-1 z-10">
									<i class="fa fa-star"></i> แนะนำ
								  </div>'; 
			}
			
			$output .= '<div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-card-foreground shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group">
							<div class="relative overflow-hidden aspect-video">
								'.$trendingBadge.'
								<a href="'.BASE_URL.'listing/'.$postSlug.'" class="block w-full h-full">
									<img src="'.$imagePath.'" alt="'.$postTitle.'" class="w-full h-full object-cover transform hover:scale-110 transition duration-500" onerror="this.src=\'https://via.placeholder.com/600x400?text=No+Image\'" />
								</a>
							</div>
							<div class="p-4 flex-grow flex flex-col justify-between">
								<h3 class="font-bold text-slate-800 dark:text-slate-200 text-[1rem] leading-tight mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
									<a href="'.BASE_URL.'listing/'.$postSlug.'">'.$postTitle.'</a>
								</h3>
								<div class="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-auto pt-3 border-t border-slate-50 dark:border-slate-800">
									<span class="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-md font-medium text-[10px]">
										<i class="fa fa-map-marker text-red-500"></i> '.$postAmphoe.'
									</span>
									<span class="flex items-center gap-1 font-medium">
										<i class="fa fa-eye text-primary"></i> '.number_format($postView).'
									</span>
								</div>
							</div>
						</div>';
		}

		if($totalRows > $limit){
			$output .= '<div class="col-span-full flex justify-center mt-8 pb-8 ap'.$postId.'">
						<div class="show_more_new_search w-full flex justify-center" id="show_more_new_search'.$postId.'">
								<div class="text-center p-2">
								<div id="loader-icon" style="display:none;"><img src="'.ADMIN_URL.'images/loader.gif" class="h-8 w-8 mx-auto" /></div>
								<button id="'.$postId.'" class="shadcn-btn shadcn-btn-outline show_more_newest_search ann'.$search.'" >โหลดเพิ่มเติม</button>
								</div>
						</div>
						</div>
						';
		}
	} else {
		$output .= '<div class="col-span-full flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
						<div class="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
							<i class="fa fa-search text-slate-300 dark:text-slate-700 text-4xl"></i>
						</div>
						<h3 class="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2">ไม่พบผลการค้นหา</h3>
						<p class="text-slate-500 dark:text-slate-400 max-w-sm">ลองใช้คำค้นหาอื่น หรือลองเลือกดูจากหมวดหมู่ยอดนิยมด้านบน</p>
					</div>';
	}
	return ($output);
}
function get_searched_post_onload($pdo,$search,$postId){
	
	$limit = get_limit_default($pdo);
	$newstring = implode(", ", preg_split("/[\s]+/", $search));
	$sql = "SELECT count(*) as number_rows FROM `uttguide_listings` WHERE post_status ='1' and id < '".$postId."' and (post_title LIKE '%$search%' OR post_description LIKE '%$newstring%')" ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM `uttguide_listings` WHERE post_status ='1' and id < '".$postId."' and (post_title LIKE '%$search%' OR post_description LIKE '%$newstring%') order by id DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$total = $statement->rowCount();
	$output = '';
	if($total > 0) {
	
	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
		$amphoeId = strip_tags($row['amphoe_id']);
		$postTitle = get_post_title($pdo,$postId);
		$postDate = get_post_date($pdo,$postId);
		$postView = get_post_view($pdo,$postId);
		$postAmphoe = get_post_amphoe($pdo,$amphoeId);
		$postSlug = $row['post_slug'];
		$imagePath = BASE_URL.'postImage/'._e($row['post_image']);
		
		$featured = _e($row['post_featured']);
		$trendingBadge = "";
		if($featured == '1'){
			$trendingBadge = '<div class="absolute top-3 left-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg z-10 flex items-center">
								<i class="fa fa-star mr-1.5"></i> แนะนำ
							  </div>'; 
		}
		
		$output .= '<div class="group bg-card text-card-foreground rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-border flex flex-col h-full transform hover:-translate-y-1">
						<div class="relative h-48 md:h-56 w-full overflow-hidden">
							'.$trendingBadge.'
							<a href="'.BASE_URL.'listing/'.$row['post_slug'].'" class="block w-full h-full">
								<img src="'.$imagePath.'" alt="'.$postTitle.'" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" onerror="this.src=\'https://via.placeholder.com/600x400?text=No+Image\'" />
							</a>
							<div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
						</div>
						
						<div class="p-5 flex flex-col flex-grow">
							<a href="'.BASE_URL.'listing/'.$row['post_slug'].'" class="block mb-2">
								<h3 class="text-lg font-bold leading-tight tracking-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200">
									'.$postTitle.'
								</h3>
							</a>
							
							<div class="mt-auto pt-4 flex items-center justify-between text-sm text-muted-foreground border-t border-border/50">
								<div class="flex items-center">
									<i class="fa fa-map-marker text-destructive mr-2"></i>
									<span class="font-medium">'.$postAmphoe.'</span>
								</div>
								<div class="flex items-center bg-secondary/10 text-secondary px-2 py-1 rounded-md text-xs font-medium">
									<i class="fa fa-eye mr-1.5"></i>
									<span>'.$postView.'</span>
								</div>
							</div>
						</div>
					</div>';
	}
	if(empty($postId)){
			$postId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="col-span-full flex justify-center mt-8 pb-8 ap'.$postId.'">
					<div class="show_more_new_search w-full flex justify-center" id="show_more_new_search'.$postId.'">
							<div class="text-center p-2">
							<div id="loader-icon" style="display:none;"><img src="'.ADMIN_URL.'images/loader.gif" class="h-8 w-8 mx-auto" /></div>
							<button id="'.$postId.'" class="shadcn-btn shadcn-btn-outline show_more_newest_search ann'.$search.'" >โหลดเพิ่มเติม</button>
							</div>
					</div>
					</div>
					';
		}
	
	} 
	return ($output);

}

//tags
function get_keywords_post($pdo,$search){	
	$limit = get_limit_default($pdo);
	$newstring = implode(", ", preg_split("/[\s]+/", $search));
	$sql = "SELECT count(*) as number_rows FROM `uttguide_listings` WHERE post_status ='1' and (post_title LIKE '%$search%' OR post_description LIKE '%$newstring%')" ;
	$newitem = $pdo->prepare($sql);
	$newitem->execute(); 
	$items = $newitem->fetchAll(PDO::FETCH_ASSOC);
	
	foreach($items as $row) {
		$totalRows = _e($row['number_rows']);
	}
	$query = "SELECT * FROM `uttguide_listings` WHERE post_status ='1' and (post_title LIKE '%$search%' OR post_description LIKE '%$newstring%') order by id and post_featured ='1' DESC LIMIT ".$limit."";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$total = $statement->rowCount();
	$searchkey = strip_tags($search);
	$output = '';
	if($total > 0) {
		$output .= '<div class="col-lg-12 border border-top-0 border-left-0 border-right-0 mb-3 mt-3"><h2 class="title-travel-page"><i class="fa fa-search" aria-hidden="true"></i> ผลการค้นหา "'.$searchkey.'" เจอทั้งหมด '.$total.' โพสต์
					</h2>
					</div>
					<hr>
					';
	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
			$amphoeId = strip_tags($row['amphoe_id']);
            $postTitle = get_post_title($pdo,$postId) ;
            $postDate = get_post_date($pdo,$postId) ;
			$postView = get_post_view($pdo,$postId) ;
			$postAmphoe = get_post_amphoe($pdo,$amphoeId) ;
			$postSlug = $row['post_slug'];
            $postImage = '<a href="'.BASE_URL.'listing/'.$row['post_slug'].'"><img src="'.BASE_URL.'postImage/'._e($row['post_image']).'" class="img-fluid postImage w-100" loading="lazy" decoding="async" alt="'.htmlspecialchars($postTitle).'"></a>' ;
			$featured = _e($row['post_featured']) ;
            $official = _e($row['post_type']) ;
            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<span class="notify-badge bg-orange-500 text-white newFontTag"><i class="fa fa-diamond newFontTag"></i>  แนะนำ</span>' ; 
            }
            $output .= '<div class="col-lg-3 shadow mt-2 pp-10">
                        <div class="card w-100 rounded post-shadow bg-light text-dark">
							'.$trendingBadge.'
                          <div class="card-body-travel text-center">
                            '.$postImage.'
                          </div>
						  <div class="card-header-travel bg-light text-dark"><h6 class="card-title-travel"><a href="'.BASE_URL.'listing/'.$row['post_slug'].'">'.$postTitle.'</a></h6></div>
                          <div class="card-footer-travel">
						  <small class="card-text-amphoe"><i class="fa fa-map-marker"></i> '.$postAmphoe.'</small></span>
                          <span style="float:right;"><small class="card-text-view"><i class="fa fa-eye"></i> '.$postView.'</small></span>
                          </div>
                        </div>
                        </div>
            ';
		
	
	}
	if(empty($postId)){
			$postId = "";
		}
	if($totalRows > $limit){
		$output .= '<div class="col-lg-12 justify-content-center">
					<div class="show_more_new_search" id="show_more_new_search'.$postId.'">
							
							<div class="col text-center p-2">
							<div id="loader-icon"><img src="'.ADMIN_URL.'images/loader.gif" class="img-fluid img-loader" /></div>
							<button id="'.$postId.'" class="show_more_newest_search btn btn-dark btn-sm ann'.$search.'" >Load More</button>
							</div>
							
					</div>
					</div>
					';
		}
	
	} else {
		$output .= '<h3 class="text-danger text-center"><i class="fa fa-exclamation-circle text-danger"></i> Sorry, Nothing Found. Try with other Search Term.</h3>';
	}
	return ($output);
}


function check_duplicate_caption($pdo,$caption){
	$query = "SELECT * FROM uttguide_listings WHERE post_title = '".$caption."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}

function active_category_select($pdo){
    $query = "SELECT * FROM uttguide_category WHERE category_status = '1' order by category_order asc, category_name asc";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
        
		$output .= '<option value="'._e($row['id']).'">'.strip_tags($row['category_name']).'</option>"';
	}
	return ($output);
}

function active_amphoe_select($pdo){
    $query = "SELECT * FROM uttguide_amphoe WHERE amphoe_status = '1' order by amphoe_id asc";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
        
		$output .= '<option value="'._e($row['amphoe_id']).'">'.strip_tags($row['amphoe_name']).'</option>"';
	}
	return ($output);
}
function amphoe_select_link($pdo){
    $query = "SELECT * FROM uttguide_amphoe WHERE amphoe_status = '1' order by amphoe_id asc";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
        $amphoeId = _e($row['amphoe_id']) ;
		$amphoeSlug = ($row['amphoe_slug']) ;
		$amphoeName = strip_tags($row['amphoe_name']);
		$output .= '<option value="'._e($row['amphoe_id']).'"><a href="'.BASE_URL.'amphoe/'.$amphoeId.'-'.$amphoeSlug.'" class="text-dark " >'.$amphoeName.'</a></option>"';
	}
	return ($output);
}

function find_image_name($pdo,$postId){
    $query = "SELECT * FROM uttguide_listings WHERE id='".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
    $result = $statement->fetchAll();
    $output = '';
    foreach($result as $row)
	{
        
		$output .= _e($row['post_image']) ;
	}
	return ($output);
}

function find_image_for_metatags($pdo,$postId){
    $query = "SELECT * FROM uttguide_listings WHERE id='".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
    $result = $statement->fetchAll();
    $output = '';
    foreach($result as $row)
	{
        
		$output .= '<img src="'.BASE_URL.'postImage/'._e($row['post_image']).'">'  ;
	}
	return ($output);
}

function find_category_id_by_slug($pdo,$catSlug){
    // Backward compatibility: If slug starts with ID-, try extracting ID
    if (preg_match('/^([0-9]+)-/', $catSlug, $matches)) {
        $legacyId = $matches[1];
        // Validate if this ID exists in listings categories
        $chk = $pdo->prepare("SELECT id FROM uttguide_category WHERE id=?");
        $chk->execute([$legacyId]);
        if($chk->rowCount() > 0) return ['id' => $legacyId, 'type' => 'listing'];
        
        // Or in blog categories
        $chk = $pdo->prepare("SELECT blogCategory_id FROM uttguide_blogcategory WHERE blogCategory_id=?");
        $chk->execute([$legacyId]);
        if($chk->rowCount() > 0) return ['id' => $legacyId, 'type' => 'blog'];
    }

    // Check primary categories
    $query = "SELECT id FROM uttguide_category WHERE category_slug=?";
	$statement = $pdo->prepare($query);
	$statement->execute(array($catSlug));
	$row = $statement->fetch(PDO::FETCH_ASSOC);
	if($row) return ['id' => $row['id'], 'type' => 'listing'];
    
    // Check blog categories
    $query = "SELECT blogCategory_id FROM uttguide_blogcategory WHERE blogCategory_slug=?";
	$statement = $pdo->prepare($query);
	$statement->execute(array($catSlug));
	$row = $statement->fetch(PDO::FETCH_ASSOC);
	if($row) return ['id' => $row['blogCategory_id'], 'type' => 'blog'];
    
	return ['id' => 0, 'type' => 'none'];
}

function find_category_name($pdo,$catId){
    $query = "SELECT * FROM uttguide_category WHERE id='".$catId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
    $result = $statement->fetchAll();
    $output = '';
    foreach($result as $row)
	{
        
		$output .= _e($row['category_name']) ;
	}
	return ($output);
}

//add
function find_amphoe_name($pdo,$amphoeId){
    $query = "SELECT * FROM uttguide_amphoe WHERE amphoe_id='".$amphoeId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
    $result = $statement->fetchAll();
    $output = '';
    foreach($result as $row)
	{
        
		$output .= _e($row['amphoe_name']) ;
	}
	return ($output);
}

function count_posts_in_listing_category($pdo, $catId) {
    $query = "SELECT count(*) as total FROM uttguide_listings WHERE post_status = '1' AND cat_id = ?";
    $statement = $pdo->prepare($query);
    $statement->execute([$catId]);
    $row = $statement->fetch(PDO::FETCH_ASSOC);
    return $row['total'];
}

function count_posts_in_blog_category($pdo, $blogCatId) {
    $query = "SELECT count(*) as total FROM uttguide_blogs WHERE blog_status = '1' AND blog_catID = ?";
    $statement = $pdo->prepare($query);
    $statement->execute([$blogCatId]);
    $row = $statement->fetch(PDO::FETCH_ASSOC);
    return $row['total'];
}

//add
function get_post_slug($pdo,$postId){
    $query = "SELECT * FROM uttguide_listings WHERE id='".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
    $result = $statement->fetchAll();
    $output = '';
    foreach($result as $row)
	{
        
		$output .= _e($row['post_slug']) ;
	}
	return ($output);
}

function find_category_by_postid($pdo,$postId){
    $query = "SELECT * FROM uttguide_listings WHERE id='".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
    $result = $statement->fetchAll();
    $output = '';
    foreach($result as $row)
	{
        
		$output .= _e($row['cat_id']) ;
	}
	return ($output);
}

function check_category_status($pdo,$catId){
   $query = "SELECT * FROM uttguide_category WHERE category_status='1' and id='".$catId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ; 
}

function count_total_blogCategoryID($pdo,$blogCatId){
	$query = "SELECT DISTINCT blog_catID FROM uttguide_blogs WHERE ".$blogCatId."";
	 $statement = $pdo->prepare($query);
	 $statement->execute();
	 $total = $statement->rowCount();
	 return _e($total) ; 
 }
    
function count_total_post($pdo){
	$query = "SELECT * FROM uttguide_listings WHERE 1";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function count_total_active_post($pdo){
	$query = "SELECT * FROM uttguide_listings WHERE post_status='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function count_total_deactive_post($pdo){
	$query = "SELECT * FROM uttguide_listings WHERE post_status='0'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}

function approve_message($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['approve_message']);
	}
	return ($output);
}
function already_liked_message($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['already_liked']);
	}
	return ($output);
}
function already_loved_message($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['already_loved']);
	}
	return ($output);
}
function get_limit_default($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row["default_load"]) ;
	}
	return ($output);
}
function get_limit_onload($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row["on_load"]) ;
	}
	return ($output);
}
function get_header_color($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= ($row['header_color']);
	}
	return ($output);
}
function get_footer_color($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= ($row['footer_color']);
	}
	return ($output);
}
function get_footerText_color($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= ($row['footer_text_color']);
	}
	return ($output);
}
function get_admin_name($pdo){
	$query = "SELECT adm_name FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			$output = strip_tags($row['adm_name']) ; 
		}
	}
	return _e($output) ;
}
function get_aboutus_name($pdo){
	$query = "SELECT about_us_name FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			$output = strip_tags($row['about_us_name']) ; 
		}
	}
	return _e($output) ;
}
function get_copyright_name($pdo){
	$query = "SELECT copyright_name FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			$output = strip_tags($row['copyright_name']) ; 
		}
	}
	return _e($output) ;
}
function get_aboutus_info($pdo){
	$query = "SELECT about_us_info FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			$output = strip_tags($row['about_us_info']) ; 
		}
	}
	return ($output) ;
}
function get_linkname($pdo){
	$query = "SELECT link_name FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			$output = strip_tags($row['link_name']) ; 
		}
	}
	return _e($output) ;
}
function get_insta_url($pdo){
	$query = "SELECT insta_url FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			if(!empty($row['insta_url'])){
			$output = '<a href="'.strip_tags($row['insta_url']).'" target="_blank"><i class="fa fa-instagram fa-2x" style="color:'.get_footerText_color($pdo).';"></i></a>&ensp;' ;
			} 
		}
	}
	return ($output) ;
}
function get_fb_url($pdo){
	$query = "SELECT fb_url FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			if(!empty($row['fb_url'])){
			$output = '<a href="'.strip_tags($row['fb_url']).'" target="_blank"><i class="fa fa-facebook-square  fa-2x" style="color:'.get_footerText_color($pdo).';"></i></a>&ensp;' ;
			} 
		}
	}
	return ($output) ;
}
function get_twitter_url($pdo){
	$query = "SELECT twitter_url FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			if(!empty($row['twitter_url'])){
			$output = '<a href="'.strip_tags($row['twitter_url']).'" target="_blank"><i class="fa fa-twitter-square fa-2x" style="color:'.get_footerText_color($pdo).';"></i></a>&ensp;' ; 
			}
		}
	}
	return ($output) ;
}
function get_linkedin_url($pdo){
	$query = "SELECT linkedin_url FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			if(!empty($row['linkedin_url'])){
			$output = '<a href="'.strip_tags($row['linkedin_url']).'" target="_blank"><i class="fa fa-linkedin-square fa-2x" style="color:'.get_footerText_color($pdo).';"></i></a>&ensp;' ; 
			}
		}
	}
	return ($output) ;
}
function get_behance_url($pdo){
	$query = "SELECT behance_url FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			if(!empty($row['behance_url'])){
			$output = '<a href="'.strip_tags($row['behance_url']).'" target="_blank"><i class="fa fa-behance-square fa-2x" style="color:'.get_footerText_color($pdo).';"></i></a>&ensp;' ;
			} 
		}
	}
	return ($output) ;
}
function get_dribble_url($pdo){
	$query = "SELECT dribble_url FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			if(!empty($row['dribble_url'])){
				$output = '<a href="'.strip_tags($row['dribble_url']).'" target="_blank"><i class="fa fa-dribbble fa-2x" style="color:'.get_footerText_color($pdo).';"></i></a>&ensp;' ;
			} 
		}
	}
	return ($output) ;
}
function get_vk_url($pdo){
	$query = "SELECT vk_url FROM ot_admin WHERE id='1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	$result = $statement->fetchAll();
	if($total > 0) {
	$output = '';
	foreach($result as $row)
		{
			if(!empty($row['vk_url'])){
			$output = '<a href="'.strip_tags($row['vk_url']).'" target="_blank"><i class="fa fa-vk fa-2x" style="color:'.get_footerText_color($pdo).';"></i></a>&ensp;' ; 
			}
		}
	}
	return ($output) ;
}
function check_slug_for_user($pdo){
	$query = "SELECT * FROM ot_admin_pages WHERE  page_status = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function fetch_active_pages_foruser($pdo){
	$query = "SELECT * FROM ot_admin_pages WHERE page_status = '1' order by page_name ASC";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= '<a style="color:'.get_footerText_color($pdo).';" href="'.BASE_URL.'page/'._e($row["page_slug"]).'"><i class="icon fa fa-caret-right" style="color:'.get_footerText_color($pdo).';"></i> &ensp;'._e($row["page_name"]).'</a><br>';
	}
	return ($output);
}
function get_page_title($pdo,$pageSlug){
	$query = "SELECT * FROM ot_admin_pages WHERE page_status = '1' and page_slug = '".$pageSlug."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row["page_name"]) ;
	}
	return ($output);
}
function check_activepage_for_user($pdo,$pageSlug){
	$query = "SELECT * FROM ot_admin_pages WHERE  page_status = '1' and page_slug = '".$pageSlug."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function get_page_content($pdo,$pageSlug){
	$query = "SELECT * FROM ot_admin_pages WHERE page_status = '1' and page_slug = '".$pageSlug."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= base64_decode($row["page_text"]) ;
	}
	return ($output);
}
function check_page_slug($pdo,$pageSlug){
	$query = "SELECT * FROM ot_admin_pages WHERE  page_slug = '".$pageSlug."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function check_page_slug_byId($pdo,$pageSlug,$pageId){
	$query = "SELECT * FROM ot_admin_pages WHERE  page_slug = '".$pageSlug."' and page_id != '".$pageId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}

function get_approve_post($pdo){
	$query = "SELECT * FROM ot_admin WHERE id = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['auto_approve']);
	}
	return ($output);
}
function get_post_title($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['post_title']);
	}
	return ($output);
}
function get_blog_title($pdo,$blogId) {
	$query = "SELECT * FROM uttguide_blogs WHERE blog_id = '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['blog_title']);
	}
	return ($output);
}
function get_blog_categoryName($pdo,$blogCatId) {
	$query = "SELECT * FROM uttguide_blogcategory WHERE blogCategory_id = '".$blogCatId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['blogCategory_name']);
	}
	return ($output);
}

function get_blog_category_post($pdo, $catId) {
    $limit = "12";
    $query = "SELECT * FROM uttguide_blogs WHERE blog_status = '1' AND blog_catID = ? ORDER BY blog_id DESC LIMIT ?";
    $stmt = $pdo->prepare($query);
    $stmt->execute([$catId, $limit]);
    $result = $stmt->fetchAll();
    $output = '';
    
    if($stmt->rowCount() > 0) {
        foreach($result as $row) {
            $blogId = $row['blog_id'];
            $blogTitle = get_blog_title($pdo, $blogId);
            $blogDatetime = get_blog_datetime_thai($pdo, $blogId);
            $blogView = get_blog_view($pdo, $blogId);
            $blogCover = BASE_URL.'blogImage/'._e($row['blog_cover']);
            
            $output .= '
            <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group">
                <a href="'.BASE_URL.'blog/'.$blogId.'" class="block aspect-video overflow-hidden">
                    <img src="'.$blogCover.'" class="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500">
                </a>
                <div class="p-5">
                    <div class="flex items-center gap-3 text-[10px] text-slate-400 mb-3 font-bold uppercase tracking-wider">
                        <span class="flex items-center gap-1"><i class="fa fa-calendar-o"></i> '.$blogDatetime.'</span>
                        <span class="flex items-center gap-1"><i class="fa fa-eye"></i> '.$blogView.' views</span>
                    </div>
                    <h3 class="text-lg font-bold text-slate-800 dark:text-white mb-4 line-clamp-2 leading-snug">
                        <a href="'.BASE_URL.'blog/'.$blogId.'" class="hover:text-primary transition-colors">'.$blogTitle.'</a>
                    </h3>
                    <div class="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                        <a href="'.BASE_URL.'blog/'.$blogId.'" class="text-sm font-bold text-primary flex items-center gap-1 group/link">
                            อ่านต่อ <i class="fa fa-arrow-right text-[10px] transform group-hover/link:translate-x-1 transition-transform"></i>
                        </a>
                    </div>
                </div>
            </div>';
        }
    } else {
        $output = '<div class="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                    <div class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                        <i class="fa fa-folder-open text-2xl"></i>
                    </div>
                    <h3 class="text-lg font-bold text-slate-600">ยังไม่มีบทความในหมวดหมู่นี้</h3>
                    <p class="text-slate-400">กรุณาเลือกหมวดหมู่อื่นเพื่อดูบทความที่น่าสนใจ</p>
                  </div>';
    }
    return $output;
}
function get_blog_paragraph($pdo,$blogId) {
	$query = "SELECT * FROM uttguide_blogs WHERE blog_id = '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['blog_paragraph']);
	}
	return ($output);
}
function get_blog_description($pdo,$blogId) {
	$query = "SELECT * FROM uttguide_blogs WHERE blog_id = '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['blog_description']);
	}
	return ($output);
}
function get_post_description($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= strip_tags($row['post_description']);
	}
	return ($output);
}
function get_post_date($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= date('d F, Y',strtotime(_e($row['post_date'])));
		
	}
	return ($output);
}
function get_post_tel($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$posttel = ($row['post_tel']) ;

		if(!$posttel){ 
			$output .= '';
		} else { 
			$output .= '<a href="tel:'.$posttel.'" class="flex items-center gap-3 p-4 rounded-xl border border-border bg-background hover:bg-muted/50 transition-colors group">
				<div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
					<i class="fa fa-phone text-primary"></i>
				</div>
				<div>
					<p class="text-xs text-muted-foreground mb-0.5">เบอร์โทรศัพท์</p>
					<p class="font-semibold text-foreground text-sm">'.$posttel.'</p>
				</div>
			</a>';
		}
	}
	return ($output);
}
function get_post_link($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$postlink = ($row['post_link']) ;

		if(!$postlink){ 
			$output .= '';
		} else { 
			$output .= '<a href="http://'.$postlink.'" target="_blank" rel="noopener" class="flex items-center gap-3 p-4 rounded-xl border border-border bg-background hover:bg-muted/50 transition-colors group">
				<div class="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/20 transition-colors">
					<i class="fa fa-globe text-secondary"></i>
				</div>
				<div class="min-w-0">
					<p class="text-xs text-muted-foreground mb-0.5">เว็บไซต์</p>
					<p class="font-semibold text-foreground text-sm truncate">'.$postlink.'</p>
				</div>
				<i class="fa fa-external-link text-muted-foreground ml-auto text-xs"></i>
			</a>';
		}
	}
	return ($output);
}


function get_blog_datetime($pdo,$blogId) {
	$query = "SELECT * FROM uttguide_blogs WHERE blog_id = '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= date('d F, Y',strtotime(_e($row['blog_datetime'])));
		
	}
	return ($output);
}
function get_blog_cover($pdo,$blogId) {
	$query = "SELECT * FROM uttguide_blogs WHERE blog_id = '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['blog_cover']);
		
	}
	return ($output);
}

// Thai Date //
$dayTH = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
$monthTH = [null,'มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
$monthTH_brev = [null,'ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

function thai_date_fullmonth($time){ 
    global $dayTH,$monthTH;   
    $thai_date_return = date("j",$time);   
    $thai_date_return.=" ".$monthTH[date("n",$time)];   
    $thai_date_return.= " ".(date("Y",$time)+543);   
    return $thai_date_return;   
} 


function get_blog_datetime_thai($pdo,$blogId) {

	$query = "SELECT * FROM uttguide_blogs WHERE blog_id = '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= thai_date_fullmonth(strtotime(_e($row['blog_datetime'])));
				
	}
	return ($output);
}

//add
function get_post_amphoe($pdo,$amphoeId) {
	$query = "SELECT * FROM uttguide_amphoe WHERE amphoe_id = '".$amphoeId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['amphoe_name']) ;
		
	}
	return ($output);
}
function get_post_category($pdo,$categoryId) {
	$query = "SELECT * FROM uttguide_category WHERE amphoe_id = '".$amphoeId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['amphoe_name']) ;
		
	}
	return ($output);
}

function get_post_like($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['post_like']);
		
	}
	return ($output);
}
function get_post_love($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['post_love']);
		
	}
	return ($output);
}
function get_post_view($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['post_view']);

		if ($output >= 1000000) {
            return round($output / 1000000, 1) . 'M';
        } elseif ($output >= 1000) {
            return round($output / 1000, 1) . 'k';
        } else {
            return $output;
        }
		
	}
	return ($output);
}
function get_blog_view($pdo,$blogId) {
	$query = "SELECT * FROM uttguide_blogs WHERE blog_id = '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['blog_view']);
		
	}
	return ($output);
}

function update_blog_view($pdo, $blogId) {
    if (!isset($_SESSION['admin'])) {
        $stmt = $pdo->prepare("UPDATE uttguide_blogs SET blog_view = blog_view + 1 WHERE blog_id = ?");
        $stmt->execute([$blogId]);
    }
}
//add
function get_keyword_view($pdo,$search) {
	$query = "SELECT * FROM uttguide_keywords WHERE keyword_name = '".$search."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
		$output .= _e($row['keyword_view']);
		
	}
	return ($output);
}
function check_userlike_post($pdo,$postId,$userIp){
	$query = "SELECT * FROM uttguide_like WHERE like_post_id = '".$postId."' and like_ip = '".$userIp."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function check_userlove_post($pdo,$postId,$userIp){
	$query = "SELECT * FROM uttguide_love WHERE love_post_id = '".$postId."' and love_ip = '".$userIp."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function check_post_foruser($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE id = '".$postId."' and post_status = '1'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$total = $statement->rowCount();
	return _e($total) ;
}
function post_trending($pdo){
	$query = "SELECT sum(post_view + post_like + post_love) as total, id FROM uttguide_listings WHERE post_featured != '1' GROUP BY id order by total desc limit 10 ";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$ids = array(); 
	$output = '';
	foreach($result as $row)
	{
		$total = _e($row['total']) ;
		if($total > 0) {
			
			$ids[] = _e($row['id']) ;
		} else {
			$output .= "";
		}
		
	}
	$output .= implode(", ", $ids);
	
	return ($output);
}

function get_sidebar_category($pdo){
	$query = "SELECT * from uttguide_category where category_status = '1' order by category_order asc, category_name asc";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
			$catId = _e($row['id']) ;
			$catSlug = ($row['category_slug']) ;
			$strLength = strip_tags($row['category_name']);
			if(strlen($strLength) > 30) {
				$dot = "...";
			} else {
				$dot = "";
			}
			$catName = strip_tags(substr_replace($row['category_name'], $dot, 30));
			$output.='<li class="w-full mb-1">
                        <a href="'.BASE_URL.'category/'.$catSlug.'" class="flex items-center text-gray-700 hover:text-primary hover:bg-blue-50 py-3 px-4 rounded-xl transition-all duration-200 w-full font-medium">
                            <div class="w-8 h-8 rounded-full bg-blue-100 text-primary flex items-center justify-center mr-3 shadow-sm">
                                <i class="fa fa-bookmark"></i>
                            </div>
                            <span>'.$catName.'</span>
                            <span class="ml-auto bg-slate-100 text-xs px-2.5 py-0.5 rounded-full text-slate-400 font-bold mr-2">'.count_posts_in_listing_category($pdo, $catId).'</span>
                            <i class="fa fa-chevron-right text-xs text-gray-400"></i>
                        </a>
                      </li>';
		
		
	}
	
	return ($output);
}


function get_sidebar_amphoe($pdo){
	$query = "SELECT * from uttguide_amphoe where amphoe_status = '1' order by amphoe_id asc";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
			$amphoeId = _e($row['amphoe_id']) ;
			$amphoeSlug = ($row['amphoe_slug']) ;
			$strLength = strip_tags($row['amphoe_name']);
			$output.='<li class="w-full mb-1">
                        <a href="'.BASE_URL.'amphoe/'.$amphoeId.'-'.$amphoeSlug.'" class="flex items-center text-foreground hover:bg-accent hover:text-accent-foreground py-2.5 px-4 rounded-md transition-colors w-full font-medium border border-transparent">
                            <div class="w-8 h-8 rounded-md bg-secondary/10 text-secondary flex items-center justify-center mr-3 shadow-sm">
                                <i class="fa fa-map-marker text-sm"></i>
                            </div>
                            <span>'.strip_tags($row['amphoe_name']).'</span>
                            <i class="fa fa-chevron-right ml-auto text-[10px] opacity-40"></i>
                        </a>
                      </li>';
		
		
	}
	
	return ($output);
}

function get_single_post($pdo,$postId) {
	$query = "SELECT * FROM uttguide_listings WHERE post_status = '1' and id= '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';

	foreach($result as $row)
	{
		$postId = strip_tags($row['id']);
		$catId = strip_tags($row['cat_id']);
		$amphoeId = strip_tags($row['amphoe_id']);
		$postTitle = get_post_title($pdo,$postId) ;
		$postDate = get_post_date($pdo,$postId) ;
		$postTel = get_post_tel($pdo,$postId) ;
		$postLink = get_post_link($pdo,$postId) ;
		$amphoeName = find_amphoe_name($pdo,$amphoeId) ;
		$categoryName = find_category_name($pdo,$catId) ;
		$keywordAll = get_keywords_toALL($pdo,$postId) ;
		$postImage = BASE_URL.'postImage/'._e($row['post_image']);
		$postView = get_post_view($pdo,$postId);

		$output .= '
            <div class="w-full">
                
                <!-- Breadcrumb -->
                <nav class="flex items-center gap-2 mb-2 text-sm text-muted-foreground flex-wrap">
                    <a href="'.BASE_URL.'" class="hover:text-foreground transition-colors">หน้าแรก</a>
                    <i class="fa fa-chevron-right text-xs opacity-50"></i>
                    <a href="javascript:history.back()" class="hover:text-foreground transition-colors">'.$categoryName.'</a>
                    <i class="fa fa-chevron-right text-xs opacity-50"></i>
                    <span class="text-foreground font-medium line-clamp-1">'.$postTitle.'</span>
                </nav>
                
                <!-- Hero Image -->
                <div class="relative rounded-2xl overflow-hidden mb-6 shadow-sm border border-border group">
                    <a href="'.$postImage.'" class="spotlight block" data-title="'.$postTitle.'">
                        <img src="'.$postImage.'" alt="'.$postTitle.'" class="w-full h-[260px] md:h-[460px] object-cover transition-transform duration-700 group-hover:scale-105">
                        <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>
                        <span class="absolute bottom-4 right-4 bg-black/40 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full flex items-center gap-1.5 pointer-events-none">
                            <i class="fa fa-search-plus"></i> คลิกเพื่อขยาย
                        </span>
                    </a>
                </div>
                
                <!-- Main Content Card -->
                <div class="rounded-2xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden mb-6">
                    
                    <!-- Header -->
                    <div class="p-6 md:p-8 border-b border-border">
                        <div class="flex flex-wrap items-center gap-2 mb-4">
                            <span class="inline-flex items-center gap-1.5 text-xs font-semibold bg-primary/10 text-primary px-3 py-1 rounded-full">
                                <i class="fa fa-tags"></i> '.$categoryName.'
                            </span>
                            <span class="inline-flex items-center gap-1.5 text-xs font-medium bg-secondary/10 text-secondary px-3 py-1 rounded-full">
                                <i class="fa fa-map-marker"></i> '.$amphoeName.'
                            </span>
                        </div>
                        <h1 class="text-2xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight mb-4">'.$postTitle.'</h1>
                        <div class="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <span class="flex items-center gap-1.5"><i class="fa fa-eye text-primary/60"></i> '.$postView.' ครั้ง</span>
                            <span class="flex items-center gap-1.5"><i class="fa fa-calendar text-primary/60"></i> '.$postDate.'</span>
                        </div>
                    </div>
                    
                    <!-- Description -->
                    <div class="p-6 md:p-8 border-b border-border">
                        <div class="text-foreground leading-relaxed text-[15px]">
                            '.apply_keyword_links($pdo, $row['post_description']).'
                        </div>
                    </div>
                    
                    <!-- Contact Info -->
                    <div class="p-6 md:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-border bg-muted/20">
                        '.$postTel.'
                        '.$postLink.'
                    </div>
                    
                    <!-- Action Bar -->
                    <div class="px-6 md:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
                        <div class="flex items-center gap-2">
                            <button class="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors px-3 py-2 rounded-lg hover:bg-primary/5 pointerCursor" id="'.$postId.'" data-status="'.$_SERVER['REMOTE_ADDR'].'">
                                <i class="fa fa-thumbs-o-up text-base userLike"></i>
                                <span class="userLi'.$postId.'">'.get_post_like($pdo,$postId).'</span>
                            </button>
                            <button class="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-rose-500 transition-colors px-3 py-2 rounded-lg hover:bg-rose-50 pointerCursor" id="'.$postId.'" data-status="'.$_SERVER['REMOTE_ADDR'].'">
                                <i class="fa fa-heart-o text-base userLove"></i>
                                <span class="userLov'.$postId.'">'.get_post_love($pdo,$postId).'</span>
                            </button>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="text-xs text-muted-foreground font-medium">แชร์:</span>
                            <a href="http://www.facebook.com/share.php?u='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="w-9 h-9 flex items-center justify-center rounded-xl bg-[#1877F2] text-white hover:scale-110 hover:shadow-md transition-all text-sm"><i class="fa fa-facebook"></i></a>
                            <a href="https://twitter.com/share?url='.BASE_URL.'listing/'.$row['post_slug'].'&text='.$postTitle.'" target="_blank" class="w-9 h-9 flex items-center justify-center rounded-xl bg-[#1DA1F2] text-white hover:scale-110 hover:shadow-md transition-all text-sm"><i class="fa fa-twitter"></i></a>
                            <a href="https://wa.me/?text='.BASE_URL.'listing/'.$row['post_slug'].'" target="_blank" class="w-9 h-9 flex items-center justify-center rounded-xl bg-[#25D366] text-white hover:scale-110 hover:shadow-md transition-all text-sm"><i class="fa fa-whatsapp"></i></a>
                            <button onclick="navigator.clipboard.writeText(\''.BASE_URL.'listing/'.$row['post_slug'].'\').then(()=>alert(\'คัดลอกลิงก์แล้ว!\'))" class="w-9 h-9 flex items-center justify-center rounded-xl bg-muted text-muted-foreground hover:bg-accent hover:scale-110 transition-all text-sm border border-border"><i class="fa fa-link"></i></button>
                        </div>
                    </div>
                </div>
                
                <!-- Keywords -->
                <div class="rounded-2xl border border-border bg-card shadow-sm p-6">
                    <p class="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                        <i class="fa fa-tags text-primary"></i> แท็กที่เกี่ยวข้อง
                    </p>
                    <div class="flex flex-wrap gap-2">
                        '.$keywordAll.'
                    </div>
                </div>
                
            </div>
		';
	}
	return ($output);


}

//add
function get_tags_category($pdo) {
	$query = "SELECT * from uttguide_category where category_status = '1' order by category_order asc, category_name asc";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
			$catId = _e($row['id']) ;
			$catSlug = ($row['category_slug']) ;
			$bgColor = ($row['category_bgcolor']) ;
			$icon = ($row['category_icon']) ;
            $catName = strip_tags($row['category_name']);

			$output .= '
                <a href="'.BASE_URL.'category/'.$catSlug.'" class="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center text-center gap-4 transform hover:-translate-y-1 relative overflow-hidden">
                    <div class="absolute top-4 right-4 bg-slate-50 dark:bg-slate-800 text-slate-400 text-xs font-bold px-2.5 py-1 rounded-full border border-slate-100 dark:border-slate-700 shadow-sm">'.count_posts_in_listing_category($pdo, $catId).'</div>
                    <div class="w-16 h-16 flex items-center justify-center rounded-2xl transition-colors duration-300" style="background-color:'.$bgColor.'20; color:'.$bgColor.'">
                        <i class="fa '.$icon.' text-2xl group-hover:scale-110 transition-transform duration-300"></i>
                    </div>
                    <span class="text-sm font-bold text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors">'.$catName.'</span>
                </a>';
	}
	
	return ($output);
}

//add
function get_keywords_all($pdo) {
	$query = "SELECT * from uttguide_keywords where keyword_status = '1' order by keyword_view DESC";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
			$keywordName = htmlspecialchars($row['keyword_name']);
			$keywordView = number_format($row['keyword_view']);

			$output .= '
                <a href="'.BASE_URL.'search/'.$keywordName.'" class="group flex items-center gap-2 px-5 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-primary text-slate-700 dark:text-slate-300 hover:text-white rounded-full border border-slate-200 dark:border-slate-700 transition-all duration-300 hover:shadow-md transform hover:-translate-y-0.5">
                    <span class="text-sm font-bold">#'.$keywordName.'</span>
                    <span class="text-[10px] bg-slate-200 dark:bg-slate-700 group-hover:bg-white/20 group-hover:text-white px-2 py-0.5 rounded-full text-slate-500 transition-colors">'.$keywordView.'</span>
                </a>';
	}
	
	return ($output);
}

//add
function get_keywords_toALL($pdo,$postId) {
	$query = "SELECT * from uttguide_listings LEFT JOIN uttguide_listing_keyword ON uttguide_listings.id=uttguide_listing_keyword.listing_id
												INNER JOIN uttguide_keywords ON uttguide_listing_keyword.keyword_id=uttguide_keywords.keyword_id
												WHERE uttguide_listings.id = '".$postId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	foreach($result as $row)
	{
			$keywordSlug = ($row['keyword_slug']) ;
			$keywordName = ($row['keyword_name']);

			$output.='<a href="'.BASE_URL.'search/'.$keywordName.'" class="text-dark " ><span class="badge-listing-keyword">#'.$keywordName.'</span></a>';
		
	}
	
	return ($output);
}



function get_single_blog_post($pdo,$blogId) {
	$query = "SELECT * FROM uttguide_blogs WHERE blog_status = '1' and blog_id= '".$blogId."'";
	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';

	foreach($result as $row)
	{
		$blogId = strip_tags($row['blog_id']);
		$blogCatId = strip_tags($row['blog_catID']);
		$blogTitle = get_blog_title($pdo,$blogId) ;
		$blogCategory = get_blog_categoryName($pdo,$blogCatId) ;
		$blogParagraph = get_blog_paragraph($pdo,$blogId) ;
		$blogDescription = apply_keyword_links($pdo, get_blog_description($pdo,$blogId)) ;
		$blogDate = get_blog_datetime_thai($pdo,$blogId) ;
		$blogView = get_blog_view($pdo,$blogId);
		$blogCover = BASE_URL.'blogImage/'._e($row['blog_cover']);

		$output .= '
            <div class="w-full">
                
                <!-- Breadcrumb -->
                <nav class="flex items-center gap-2 mb-2 text-sm text-muted-foreground flex-wrap">
                    <a href="'.BASE_URL.'" class="hover:text-foreground transition-colors">หน้าแรก</a>
                    <i class="fa fa-chevron-right text-xs opacity-50"></i>
                    <a href="'.BASE_URL.'blogs" class="hover:text-foreground transition-colors">Blogs</a>
                    <i class="fa fa-chevron-right text-xs opacity-50"></i>
                    <span class="text-foreground font-medium line-clamp-1">'.$blogTitle.'</span>
                </nav>
                
                <!-- Hero Image -->
                <div class="relative rounded-2xl overflow-hidden mb-6 shadow-sm border border-border group">
                    <img src="'.$blogCover.'" alt="'.$blogTitle.'" class="w-full h-[260px] md:h-[500px] object-cover transition-transform duration-700 group-hover:scale-105">
                    <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>
                </div>
                
                <!-- Main Content Card -->
                <article class="rounded-2xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden mb-6">
                    
                    <!-- Header -->
                    <div class="p-6 md:p-10 border-b border-border">
                        <div class="flex flex-wrap items-center gap-2 mb-4">
                            <span class="inline-flex items-center gap-1.5 text-xs font-semibold bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-wider">
                                <i class="fa fa-bookmark"></i> '.$blogCategory.'
                            </span>
                        </div>
                        <h1 class="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight mb-6">'.$blogTitle.'</h1>
                        <div class="flex flex-wrap items-center gap-6 text-sm text-muted-foreground pt-2">
                            <span class="flex items-center gap-2 font-medium bg-muted px-3 py-1.5 rounded-lg text-foreground/80"><i class="fa fa-eye text-primary"></i> '.number_format($blogView).' views</span>
                            <span class="flex items-center gap-2"><i class="fa fa-calendar-o"></i> '.$blogDate.'</span>
                        </div>
                    </div>
                    
                    <!-- Description -->
                    <div class="p-6 md:p-10">
                        <div class="prose prose-slate dark:prose-invert max-w-none prose-img:rounded-xl prose-headings:text-foreground prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-p:leading-relaxed text-[16px] md:text-[18px]">
                            '.$blogDescription.'
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="px-6 py-6 md:px-10 md:py-8 border-t border-border bg-muted/20">
                        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div class="flex items-center gap-4">
                                <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                    <i class="fa fa-user text-xl"></i>
                                </div>
                                <div>
                                    <p class="text-sm font-bold text-foreground">Uttgo Team</p>
                                    <p class="text-xs text-muted-foreground">กองบรรณาธิการ UTTGO</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="text-xs font-bold text-slate-400 mr-2 uppercase tracking-widest">Share:</span>
                                <a href="https://www.facebook.com/sharer/sharer.php?u='.BASE_URL.'blog/'.$blogId.'" target="_blank" class="w-9 h-9 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center hover:bg-[#1877F2] hover:text-white transition-all shadow-sm">
                                    <i class="fa fa-facebook text-sm"></i>
                                </a>
                                <a href="https://twitter.com/intent/tweet?url='.BASE_URL.'blog/'.$blogId.'" target="_blank" class="w-9 h-9 rounded-full bg-[#1DA1F2]/10 text-[#1DA1F2] flex items-center justify-center hover:bg-[#1DA1F2] hover:text-white transition-all shadow-sm">
                                    <i class="fa fa-twitter text-sm"></i>
                                </a>
                                <button onclick="navigator.clipboard.writeText(\''.BASE_URL.'blog/'.$blogId.'\').then(()=>alert(\'คัดลอกลิงก์แล้ว!\'))" class="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 transition-all shadow-sm border border-slate-200">
                                    <i class="fa fa-link text-sm"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                </article>
                
            </div>
		';
	}
	return ($output) ;
}

function get_latest_post_all($pdo) {
    $limit = '8';
    // Combine Listings and Blogs using UNION for latest sorting
	$query = "
        (SELECT 
            id as uid, 
            post_title as title, 
            post_view as views, 
            post_image as image, 
            post_slug as slug, 
            amphoe_id as location_id,
            post_featured as featured,
            'listing' as type,
            id as sort_key
        FROM uttguide_listings 
        WHERE post_status = '1'
        ORDER BY id DESC LIMIT 20)
        UNION ALL
        (SELECT 
            blog_id as uid, 
            blog_title as title, 
            blog_view as views, 
            blog_cover as image, 
            '' as slug, 
            '0' as location_id,
            blog_featured as featured,
            'blog' as type,
            blog_id as sort_key
        FROM uttguide_blogs 
        WHERE blog_status = '1'
        ORDER BY blog_id DESC LIMIT 20)
        ORDER BY sort_key DESC LIMIT ".$limit;

	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();

	if($total > 0) {
        foreach($result as $row)
        {
            $uid = $row['uid'];
            $title = htmlspecialchars($row['title']);
            $views = $row['views'];
            $image = $row['image'];
            $slug = $row['slug'];
            $type = $row['type'];
            $featured = $row['featured'];
            
            $url = ($type == 'listing') ? BASE_URL.'listing/'.$uid.'-'.$slug : BASE_URL.'blog/'.$uid;
            $imagePath = ($type == 'listing') ? BASE_URL.'postImage/'.$image : BASE_URL.'blogImage/'.$image;
            
            $locationLabel = "";
            if($type == 'listing') {
                $amphoe = get_post_amphoe($pdo, $row['location_id']);
                $locationLabel = '<span class="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-md font-medium text-[10px]">
                                    <i class="fa fa-map-marker text-red-500"></i> '.$amphoe.'
                                 </span>';
            } else {
                $locationLabel = '<span class="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-md font-medium text-[10px]">
                                    <i class="fa fa-newspaper"></i> บทความ
                                 </span>';
            }

            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<div class="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-lg flex items-center gap-1 z-10"><i class="fa fa-star"></i> แนะนำ</div>' ; 
            }

            $output .= '<div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-card-foreground shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group">
                            <div class="relative overflow-hidden aspect-video">
                                '.$trendingBadge.'
                                <a href="'.$url.'" class="block w-full h-full">
                                    <img src="'.$imagePath.'" alt="'.$title.'" class="w-full h-full object-cover transform hover:scale-110 transition duration-500" onerror="this.src=\'https://via.placeholder.com/600x400?text=No+Image\'" />
                                </a>
                            </div>
                            <div class="p-4 flex-grow flex flex-col justify-between">
                                <h3 class="font-bold text-slate-800 dark:text-slate-200 text-[1rem] leading-tight mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
                                    <a href="'.$url.'">'.$title.'</a>
                                </h3>
                                <div class="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-auto pt-3 border-t border-slate-50 dark:border-slate-800">
                                    '.$locationLabel.'
                                    <span class="flex items-center gap-1 font-medium">
                                        <i class="fa fa-eye text-primary"></i> '.number_format($views).'
                                    </span>
                                </div>
                            </div>
                        </div>';
        }

        // For combined results, we show a simplified load more or direct to search/blogs
        $output .= '<div class="col-span-full flex justify-center mt-8 pb-8">
                        <div class="w-full flex justify-center">
                                <div class="text-center p-2">
                                    <a href="'.BASE_URL.'listings" class="shadcn-btn shadcn-btn-outline">ดูรายการทั้งหมด</a>
                                </div>
                        </div>
                    </div>';
    }
	return ($output);
}

function get_popular_post_all($pdo) {
    $limit = '50';
    // Combine Listings and Blogs using UNION for sorting by view count
	$query = "
        (SELECT 
            id as uid, 
            post_title as title, 
            post_view as views, 
            post_image as image, 
            post_slug as slug, 
            amphoe_id as location_id,
            post_featured as featured,
            'listing' as type
        FROM uttguide_listings 
        WHERE post_status = '1')
        UNION ALL
        (SELECT 
            blog_id as uid, 
            blog_title as title, 
            blog_view as views, 
            blog_cover as image, 
            '' as slug, 
            '0' as location_id,
            blog_featured as featured,
            'blog' as type
        FROM uttguide_blogs 
        WHERE blog_status = '1')
        ORDER BY CAST(views AS UNSIGNED) DESC LIMIT ".$limit;

	$statement = $pdo->prepare($query);
	$statement->execute();
	$result = $statement->fetchAll();
	$output = '';
	$total = $statement->rowCount();

	if($total > 0) {
        $rank = 1;
        foreach($result as $row)
        {
            $uid = $row['uid'];
            $title = htmlspecialchars($row['title']);
            $views = $row['views'];
            $image = $row['image'];
            $slug = $row['slug'];
            $type = $row['type'];
            $featured = $row['featured'];
            
            $url = ($type == 'listing') ? BASE_URL.'listing/'.$uid.'-'.$slug : BASE_URL.'blog/'.$uid;
            $imagePath = ($type == 'listing') ? BASE_URL.'postImage/'.$image : BASE_URL.'blogImage/'.$image;
            
            $locationLabel = "";
            if($type == 'listing') {
                $amphoe = get_post_amphoe($pdo, $row['location_id']);
                $locationLabel = '<span class="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-md font-medium text-[10px]">
                                    <i class="fa fa-map-marker text-red-500"></i> '.$amphoe.'
                                 </span>';
            } else {
                $locationLabel = '<span class="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-md font-medium text-[10px]">
                                    <i class="fa fa-newspaper"></i> บทความ
                                 </span>';
            }

            $trendingBadge = "";
            if($featured == '1'){
               $trendingBadge = '<div class="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-lg flex items-center gap-1 z-10"><i class="fa fa-star"></i> แนะนำ</div>' ; 
            }

            // Rank Badge
            $rankColor = "bg-slate-900 text-white";
            if($rank == 1) $rankColor = "bg-yellow-400 text-yellow-900 ring-4 ring-yellow-400/20";
            if($rank == 2) $rankColor = "bg-slate-300 text-slate-800 ring-4 ring-slate-300/20";
            if($rank == 3) $rankColor = "bg-orange-400 text-orange-950 ring-4 ring-orange-400/20";

            $output .= '<div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-card-foreground shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group relative">
                            <!-- Rank Overlay -->
                            <div class="absolute top-3 right-3 '.$rankColor.' w-8 h-8 rounded-full flex items-center justify-center text-xs font-black z-20 shadow-lg">
                                '.$rank.'
                            </div>
                            
                            <div class="relative overflow-hidden aspect-video">
                                '.$trendingBadge.'
                                <a href="'.$url.'" class="block w-full h-full">
                                    <img src="'.$imagePath.'" alt="'.$title.'" class="w-full h-full object-cover transform hover:scale-110 transition duration-500" onerror="this.src=\'https://via.placeholder.com/600x400?text=No+Image\'" />
                                </a>
                            </div>
                            <div class="p-4 flex-grow flex flex-col justify-between">
                                <h3 class="font-bold text-slate-800 dark:text-slate-200 text-[1rem] leading-tight mb-3 line-clamp-2 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
                                    <a href="'.$url.'">'.$title.'</a>
                                </h3>
                                <div class="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-auto pt-3 border-t border-slate-50 dark:border-slate-800">
                                    '.$locationLabel.'
                                    <span class="flex items-center gap-1 font-medium">
                                        <i class="fa fa-eye text-primary"></i> '.number_format($views).'
                                    </span>
                                </div>
                            </div>
                        </div>';
            $rank++;
        }
    }
	return ($output);
}

// SEO Auto Keyword Linker
function apply_keyword_links($pdo, $content) {
    // Avoid double linking and don't link inside scripts/styles
    if (empty($content)) return $content;
    
    $stmt = $pdo->query("SELECT keyword, target_listing_id FROM uttguide_keyword_links");
    $links = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Sort keywords by length DESC to match longest phrases first
    usort($links, function($a, $b) {
        return mb_strlen($b['keyword']) - mb_strlen($a['keyword']);
    });
    
    foreach($links as $link) {
        $keyword = preg_quote($link['keyword'], '/');
        $url = BASE_URL . "listing/" . $link['target_listing_id'];
        $replacement = '<a href="'.$url.'" class="text-primary hover:underline font-bold">'.$link['keyword'].'</a>';
        
        // Pattern: Match keyword ONLY if it's NOT inside an existing <a> tag or any other HTML tag attribute
        // This is a simplified regex for Thai since \b doesn't work. 
        // It checks that it's not preceded by < and not followed by > (basic tag check)
        // AND not inside an already existing <a ...>...</a>
        
        // Using a more advanced regex that ignores anything inside tags
        $pattern = '/(?<!<[^>])' . $keyword . '(?![^<]*>)(?![^<]*<\/a>)/u';
        
        // We only replace the FIRST occurrence to keep it natural and good for SEO
        $new_content = preg_replace($pattern, $replacement, $content, 1);
        if ($new_content !== null) {
            $content = $new_content;
        }
    }
    return $content;
}

?>